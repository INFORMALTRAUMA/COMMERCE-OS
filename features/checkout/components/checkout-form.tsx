"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Lock,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { appConfig } from "@/config/app.config";
import { checkoutConfig } from "@/config/checkout.config";
import { useCart } from "@/features/cart/components";
import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import {
  AddressFields,
  checkoutInputClass,
} from "@/features/checkout/components/address-fields";
import { CheckoutProgress } from "@/features/checkout/components/checkout-progress";
import type {
  CheckoutPreview,
  PlaceCheckoutResult,
} from "@/features/checkout/types";
import { placeCheckoutSchema } from "@/features/checkout/validation";
import { ProductPrice } from "@/features/storefront/components/product-price";
import { useSession } from "@/lib/auth/client";
import { cn } from "@/lib/utils";

type FormValues = z.infer<typeof placeCheckoutSchema>;

type ApiEnvelope<T> = {
  success: boolean;
  data?: T;
  error?: { message?: string };
};

const NOTE_MAX = 250;

function StepCard({
  step,
  title,
  children,
  id,
  icon,
}: {
  step: number;
  title: string;
  children: React.ReactNode;
  id: string;
  icon?: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-md border border-[#E5E5E5] bg-white px-2 py-1.5"
    >
      <h2
        id={id}
        className="mb-1 flex items-center gap-1.5 text-[0.625rem] font-semibold text-text-primary"
      >
        <span
          className="inline-flex size-3.5 shrink-0 items-center justify-center rounded-full bg-text-primary text-[0.5625rem] font-medium text-white"
          data-numeric
          aria-hidden
        >
          {step}
        </span>
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function resolveCheckoutStep(values: {
  email: string;
  phone: string;
  fullName: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  shippingMethodId: string;
}): number {
  if (!values.email.trim() || !values.phone.trim()) return 1;
  if (
    !values.fullName.trim() ||
    !values.line1.trim() ||
    !values.city.trim() ||
    !values.state.trim() ||
    !values.postalCode.trim()
  ) {
    return 2;
  }
  if (!values.shippingMethodId) return 3;
  return 4;
}

/**
 * Checkout — one locked viewport: carded steps + summary. Readable density.
 */
export function CheckoutForm() {
  const router = useRouter();
  const { data: session } = useSession();
  const { refresh: refreshCart } = useCart();
  const [preview, setPreview] = React.useState<CheckoutPreview | null>(null);
  const [loadingPreview, setLoadingPreview] = React.useState(true);
  const [previewError, setPreviewError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [couponInput, setCouponInput] = React.useState("");
  const [appliedCoupon, setAppliedCoupon] = React.useState("");
  const [showBilling, setShowBilling] = React.useState(false);
  const [marketingOptIn, setMarketingOptIn] = React.useState(false);
  const [saveAddress, setSaveAddress] = React.useState(true);
  const [summaryOpen, setSummaryOpen] = React.useState(false);
  const [showNote, setShowNote] = React.useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(placeCheckoutSchema),
    defaultValues: {
      email: "",
      phone: "",
      shippingMethodId: checkoutConfig.shippingMethods[0]?.id ?? "standard",
      billingSameAsShipping: true,
      customerNote: "",
      shipping: {
        fullName: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        country: checkoutConfig.defaultCountry,
      },
      billing: {
        fullName: "",
        line1: "",
        line2: "",
        city: "",
        state: "",
        postalCode: "",
        country: checkoutConfig.defaultCountry,
      },
    },
  });

  const shippingMethodId = form.watch("shippingMethodId");
  const billingSameAsShipping = form.watch("billingSameAsShipping");
  const email = form.watch("email");
  const phone = form.watch("phone");
  const shipping = form.watch("shipping");
  const customerNote = form.watch("customerNote") ?? "";

  const currentStep = resolveCheckoutStep({
    email,
    phone,
    fullName: shipping?.fullName ?? "",
    line1: shipping?.line1 ?? "",
    city: shipping?.city ?? "",
    state: shipping?.state ?? "",
    postalCode: shipping?.postalCode ?? "",
    shippingMethodId,
  });

  const loadPreview = React.useCallback(
    async (methodId: string, couponCode?: string) => {
      setLoadingPreview(true);
      setPreviewError(null);
      try {
        const params = new URLSearchParams({ shippingMethodId: methodId });
        if (couponCode) params.set("couponCode", couponCode);
        const response = await fetch(`/api/checkout?${params.toString()}`, {
          credentials: "include",
        });
        const payload = (await response.json()) as ApiEnvelope<CheckoutPreview>;
        if (!payload.success || !payload.data) {
          throw new Error(payload.error?.message ?? "Unable to load checkout");
        }
        setPreview(payload.data);
        if (payload.data.couponError) {
          toast.error(payload.data.couponError);
          setAppliedCoupon("");
        }
        if (payload.data.cart.lines.length === 0) {
          setPreviewError("Your cart is empty");
        }
      } catch (error) {
        setPreviewError(
          error instanceof Error ? error.message : "Unable to load checkout",
        );
        setPreview(null);
      } finally {
        setLoadingPreview(false);
      }
    },
    [],
  );

  React.useEffect(() => {
    void loadPreview(shippingMethodId, appliedCoupon || undefined);
  }, [shippingMethodId, appliedCoupon, loadPreview]);

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const response = await fetch("/api/checkout/place", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          couponCode: appliedCoupon || undefined,
        }),
      });
      const payload =
        (await response.json()) as ApiEnvelope<PlaceCheckoutResult>;
      if (!payload.success || !payload.data) {
        throw new Error(payload.error?.message ?? "Checkout failed");
      }
      await refreshCart();
      toast.success("Order placed", {
        description: `Order ${payload.data.order.orderNumber}`,
      });
      router.push(`/checkout/confirmation/${payload.data.order.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Checkout failed");
      void loadPreview(shippingMethodId);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingPreview && !preview) {
    return (
      <div
        className="flex items-center gap-2 py-16 text-sm text-[#717171]"
        aria-busy="true"
      >
        <Spinner className="size-4" label="Loading checkout" />
        Preparing checkout…
      </div>
    );
  }

  if (previewError && (!preview || preview.cart.lines.length === 0)) {
    return (
      <div className="space-y-3 py-16">
        <h2 className="text-base font-semibold text-text-primary">
          Cannot checkout
        </h2>
        <p className="text-sm text-[#717171]">{previewError}</p>
        <Button asChild className="h-10 rounded-md text-sm">
          <Link href="/cart">Back to cart</Link>
        </Button>
      </div>
    );
  }

  const summary = preview?.summary;
  const issues = preview?.issues ?? [];
  const lineCount = preview?.cart.lines.length ?? 0;
  const canSubmit =
    !submitting &&
    !loadingPreview &&
    Boolean(preview?.canPlaceOrder) &&
    issues.length === 0;
  const totalLabel = summary
    ? formatMoneyMinor(summary.totalAmount, summary.currency)
    : "";
  const compareAtSavings =
    preview?.cart.lines.reduce((sum, line) => {
      if (
        line.compareAtAmount != null &&
        line.compareAtAmount > line.unitPriceAmount
      ) {
        return (
          sum + (line.compareAtAmount - line.unitPriceAmount) * line.quantity
        );
      }
      return sum;
    }, 0) ?? 0;

  const signInHref = `${appConfig.auth.signInUrl}?callbackUrl=${encodeURIComponent("/checkout")}`;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit, (errors) => {
        const first =
          errors.email?.message ||
          errors.phone?.message ||
          errors.shipping?.fullName?.message ||
          errors.shipping?.line1?.message ||
          errors.shipping?.city?.message ||
          errors.shipping?.state?.message ||
          errors.shipping?.postalCode?.message ||
          errors.shipping?.country?.message ||
          errors.shippingMethodId?.message ||
          errors.billing?.fullName?.message ||
          "Check the highlighted fields";
        toast.error(first);
      })}
      className="flex min-h-0 flex-1 flex-col overflow-hidden pb-14 lg:pb-0"
      noValidate
    >
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5">
          <h1 className="text-lg font-semibold tracking-tight text-text-primary">
            Checkout
          </h1>
          {!session?.user ? (
            <p className="text-xs text-[#717171]">
              Returning customer?{" "}
              <Link
                href={signInHref}
                className="font-medium text-text-primary underline-offset-2 hover:underline"
              >
                Log in
              </Link>
            </p>
          ) : null}
        </div>
        <CheckoutProgress
          currentStep={currentStep}
          className="w-full max-w-md"
        />
      </div>

      <div className="grid min-h-0 flex-1 items-stretch gap-1.5 overflow-hidden lg:grid-cols-[minmax(0,1fr)_minmax(17rem,20rem)] lg:gap-2.5">
        <div className="order-2 flex min-h-0 min-w-0 flex-col gap-1 overflow-y-auto lg:order-1">
          <StepCard step={1} id="contact-heading" title="Contact information">
            <div className="grid gap-1 sm:grid-cols-2">
              <Field
                compact
                label="Email address"
                htmlFor="email"
                required
                error={form.formState.errors.email?.message}
              >
                <Input
                  size="sm"
                  id="email"
                  type="email"
                  autoComplete="email"
                  className={checkoutInputClass}
                  {...form.register("email")}
                />
              </Field>
              <Field
                compact
                label="Phone number"
                htmlFor="phone"
                required
                error={form.formState.errors.phone?.message}
              >
                <Input
                  size="sm"
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  className={checkoutInputClass}
                  {...form.register("phone")}
                />
              </Field>
            </div>
            <label className="mt-1.5 flex items-center gap-1.5 text-[0.6875rem] text-[#717171]">
              <input
                type="checkbox"
                className="size-3 accent-text-primary"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
              />
              Email me with news and offers
            </label>
          </StepCard>

          <StepCard step={2} id="delivery-heading" title="Delivery address">
            <AddressFields
              prefix="shipping"
              register={form.register}
              setValue={form.setValue}
              watch={form.watch}
              errors={form.formState.errors}
              autoCompletePrefix="shipping"
            />
            <label className="mt-1.5 flex items-center gap-1.5 text-[0.6875rem] text-[#717171]">
              <input
                type="checkbox"
                className="size-3 accent-text-primary"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
              />
              Save this address for next time
            </label>
            {showBilling || !billingSameAsShipping ? (
              <div className="mt-2 space-y-1.5 border-t border-[#E5E5E5] pt-2">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-[0.6875rem] font-semibold text-text-primary">
                    Billing address
                  </h3>
                  <button
                    type="button"
                    className="text-[0.6875rem] text-[#717171] underline-offset-2 hover:underline"
                    onClick={() => {
                      setShowBilling(false);
                      form.setValue("billingSameAsShipping", true);
                      form.clearErrors("billing");
                    }}
                  >
                    Same as shipping
                  </button>
                </div>
                <AddressFields
                  prefix="billing"
                  register={form.register}
                  setValue={form.setValue}
                  watch={form.watch}
                  errors={form.formState.errors}
                  autoCompletePrefix="billing"
                />
              </div>
            ) : (
              <button
                type="button"
                className="mt-1 text-[0.6875rem] text-[#717171] underline-offset-2 hover:underline"
                onClick={() => {
                  setShowBilling(true);
                  form.setValue("billingSameAsShipping", false);
                }}
              >
                Use a different billing address
              </button>
            )}
          </StepCard>

          <StepCard
            step={3}
            id="method-heading"
            title="Shipping method"
            icon={
              <Truck
                className="size-3 text-text-primary"
                strokeWidth={1.5}
                aria-hidden
              />
            }
          >
            <div
              className="flex flex-col gap-1"
              role="radiogroup"
              aria-label="Shipping method"
            >
              {(preview?.shippingMethods ?? checkoutConfig.shippingMethods).map(
                (method) => {
                  const selected = shippingMethodId === method.id;
                  return (
                    <label
                      key={method.id}
                      className={cn(
                        "flex min-h-6 cursor-pointer items-center gap-2 rounded-[0.2rem] border bg-white px-1.5 py-0.5",
                        selected
                          ? "border-text-primary"
                          : "border-[#E5E5E5] hover:border-[#C4C4C4]",
                      )}
                    >
                      <input
                        type="radio"
                        className="size-3 shrink-0 accent-text-primary"
                        value={method.id}
                        checked={selected}
                        onChange={() =>
                          form.setValue("shippingMethodId", method.id)
                        }
                      />
                      <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                        <span className="min-w-0 truncate text-xs font-medium text-text-primary">
                          {method.label}
                          <span className="ml-1.5 font-normal text-[#717171]">
                            {method.description}
                          </span>
                        </span>
                        <span
                          className="shrink-0 text-xs font-semibold text-text-primary"
                          data-numeric
                        >
                          {method.amountMinor === 0
                            ? "Free"
                            : formatMoneyMinor(
                                method.amountMinor,
                                appConfig.defaultCurrency,
                              )}
                        </span>
                      </span>
                    </label>
                  );
                },
              )}
            </div>
          </StepCard>

          <StepCard step={4} id="note-heading" title="Order notes (optional)">
            {showNote ? (
              <div className="relative">
                <Textarea
                  id="customerNote"
                  rows={2}
                  maxLength={NOTE_MAX}
                  placeholder="Add delivery or gift instructions"
                  className="min-h-8 rounded-[0.2rem] border-[#E5E5E5] bg-white px-1.5 py-1 text-[0.6875rem]"
                  {...form.register("customerNote")}
                />
                <span
                  className="pointer-events-none absolute right-2 bottom-1 text-[0.625rem] text-[#717171]"
                  data-numeric
                >
                  {customerNote.length}/{NOTE_MAX}
                </span>
              </div>
            ) : (
              <button
                type="button"
                className="text-[0.6875rem] text-[#717171] underline-offset-2 hover:underline"
                onClick={() => setShowNote(true)}
              >
                + Add delivery or gift instructions
              </button>
            )}
          </StepCard>
        </div>

        <aside className="order-1 flex min-h-0 flex-col self-stretch lg:order-2">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-md border border-[#E5E5E5] bg-white p-2">
            <div className="mb-1 flex shrink-0 items-center justify-between gap-2">
              <h2 className="text-[0.625rem] font-semibold text-text-primary">
                Order summary
              </h2>
              <Link
                href="/cart"
                className="text-[0.6875rem] text-[#717171] underline-offset-2 hover:underline"
              >
                Edit cart
              </Link>
            </div>

            <button
              type="button"
              className="mb-2 flex w-full items-center justify-between text-left lg:hidden"
              aria-expanded={summaryOpen}
              onClick={() => setSummaryOpen((o) => !o)}
            >
              <span className="text-sm text-text-primary">
                {lineCount} {lineCount === 1 ? "item" : "items"}
                {summary ? (
                  <span className="ml-1.5 text-[#717171]" data-numeric>
                    · {totalLabel}
                  </span>
                ) : null}
              </span>
              <span className="text-xs text-[#717171]">
                {summaryOpen ? "Hide" : "Details"}
              </span>
            </button>

            {issues.length > 0 ? (
              <ul
                className="mb-2 space-y-1 text-xs text-error"
                role="alert"
              >
                {issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            ) : null}

            <div
              className={cn(
                summaryOpen ? "block" : "hidden",
                "min-h-0 flex-1 overflow-y-auto lg:block",
              )}
            >
              <ul className="mb-2 max-h-28 space-y-2 overflow-y-auto">
                {preview?.cart.lines.map((line) => {
                  const lineCompareAt =
                    line.compareAtAmount != null &&
                    line.compareAtAmount > line.unitPriceAmount
                      ? line.compareAtAmount * line.quantity
                      : null;
                  return (
                    <li key={line.id} className="flex gap-2.5">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-[#F3F3F3]">
                        {line.imageUrl ? (
                          <Image
                            src={line.imageUrl}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                            unoptimized={line.imageUrl.startsWith("/uploads/")}
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-text-primary">
                          {line.productName}
                        </p>
                        <p className="truncate text-[0.6875rem] text-[#717171]">
                          {line.variantName} · Qty {line.quantity}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <ProductPrice
                          priceAmount={line.lineTotalAmount}
                          compareAtAmount={lineCompareAt}
                          size="xs"
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mb-2 flex gap-2">
                <Input
                  size="sm"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className={cn(checkoutInputClass, "flex-1")}
                  placeholder="Have a code?"
                  disabled={loadingPreview || submitting}
                  aria-label="Coupon code"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-6 shrink-0 rounded-[0.2rem] border-[#E5E5E5] px-2 text-[0.6875rem]"
                  disabled={loadingPreview || submitting || !couponInput.trim()}
                  onClick={() =>
                    setAppliedCoupon(couponInput.trim().toUpperCase())
                  }
                >
                  Apply
                </Button>
              </div>
              {preview?.promotion ? (
                <p className="mb-2 text-xs text-[#717171]">
                  {preview.promotion.couponCode} applied{" "}
                  <button
                    type="button"
                    className="underline"
                    onClick={() => {
                      setAppliedCoupon("");
                      setCouponInput("");
                    }}
                  >
                    Remove
                  </button>
                </p>
              ) : null}
            </div>

            {summary ? (
              <dl className="mt-auto space-y-1.5 border-t border-[#E5E5E5] pt-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#717171]">Subtotal</dt>
                  <dd data-numeric>
                    {formatMoneyMinor(summary.subtotalAmount, summary.currency)}
                  </dd>
                </div>
                {compareAtSavings > 0 ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#717171]">Savings</dt>
                    <dd className="text-text-primary" data-numeric>
                      −{formatMoneyMinor(compareAtSavings, summary.currency)}
                    </dd>
                  </div>
                ) : null}
                {summary.discountAmount > 0 ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#717171]">Discount</dt>
                    <dd data-numeric>
                      −
                      {formatMoneyMinor(
                        summary.discountAmount,
                        summary.currency,
                      )}
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between gap-2">
                  <dt className="text-[#717171]">Shipping</dt>
                  <dd data-numeric>
                    {summary.shippingAmount === 0
                      ? "Free"
                      : formatMoneyMinor(
                          summary.shippingAmount,
                          summary.currency,
                        )}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#717171]">{summary.tax.label}</dt>
                  <dd data-numeric>
                    {formatMoneyMinor(summary.taxAmount, summary.currency)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-[#E5E5E5] pt-2">
                  <dt>
                    <span className="block text-sm font-bold text-text-primary">
                      Total
                    </span>
                    <span className="text-[0.6875rem] font-normal text-[#717171]">
                      Inclusive of all taxes
                    </span>
                  </dt>
                  <dd
                    className="text-base font-bold text-text-primary"
                    data-numeric
                  >
                    {formatMoneyMinor(summary.totalAmount, summary.currency)}
                  </dd>
                </div>
              </dl>
            ) : null}

            <p className="mt-2 flex items-center gap-1.5 text-[0.6875rem] text-[#717171]">
              <Lock className="size-3 shrink-0" strokeWidth={1.5} aria-hidden />
              {checkoutConfig.payment.prepareMessage}
            </p>

            <div className="mt-1.5 hidden shrink-0 flex-col gap-1 lg:flex">
              <Button
                type="submit"
                className="h-8 w-full rounded-[0.25rem] text-xs"
                disabled={!canSubmit}
              >
                <Lock className="size-3" strokeWidth={1.5} aria-hidden />
                {submitting ? "Placing…" : `Pay ${totalLabel}`}
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-7 w-full rounded-[0.25rem] border-text-primary text-[0.6875rem]"
              >
                <Link href="/cart">
                  <ArrowLeft className="size-3.5" strokeWidth={1.5} aria-hidden />
                  Back to cart
                </Link>
              </Button>
            </div>
          </div>
        </aside>
      </div>

      <p className="mt-2 flex shrink-0 flex-wrap items-center justify-center gap-x-5 gap-y-1 border-t border-[#E5E5E5] pt-2 text-[0.6875rem] text-[#717171]">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="size-3.5" strokeWidth={1.25} aria-hidden />
          Secure payments
        </span>
        <span className="inline-flex items-center gap-1">
          <RotateCcw className="size-3.5" strokeWidth={1.25} aria-hidden />
          Easy returns
        </span>
        <span className="inline-flex items-center gap-1">
          <Truck className="size-3.5" strokeWidth={1.25} aria-hidden />
          Fast delivery
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="size-3.5" strokeWidth={1.25} aria-hidden />
          Need help?
        </span>
      </p>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#E5E5E5] bg-[#F9F9F9] px-3 py-2 lg:hidden">
        <Button
          type="submit"
          className="h-9 w-full rounded-md text-sm"
          disabled={!canSubmit}
        >
          <Lock className="size-3.5" strokeWidth={1.5} aria-hidden />
          {submitting ? "Placing…" : `Pay ${totalLabel}`}
        </Button>
      </div>
    </form>
  );
}
