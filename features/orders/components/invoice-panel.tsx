import { formatMoneyMinor } from "@/features/catalog/lib/product-helpers";
import type { InvoiceView } from "@/features/orders/types";

type InvoicePanelProps = {
  invoice: InvoiceView;
};

export function InvoicePanel({ invoice }: InvoicePanelProps) {
  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-card-title font-semibold text-text-primary">
            Invoice {invoice.invoiceNumber}
          </h2>
          <p className="text-caption text-text-secondary">
            Issued {new Date(invoice.issuedAt).toLocaleString()} ·{" "}
            {invoice.status}
          </p>
        </div>
        <p className="text-card-title font-semibold text-text-primary">
          {formatMoneyMinor(invoice.totalAmount, invoice.currency)}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-caption text-text-secondary">Bill to</p>
          <p className="text-body text-text-primary">{invoice.billing.fullName}</p>
          <p className="text-caption text-text-secondary">
            {invoice.billing.line1}
            {invoice.billing.line2 ? `, ${invoice.billing.line2}` : ""}
          </p>
          <p className="text-caption text-text-secondary">
            {invoice.billing.city}, {invoice.billing.state}{" "}
            {invoice.billing.postalCode}
          </p>
          <p className="text-caption text-text-secondary">
            {invoice.customerEmail}
          </p>
        </div>
        <dl className="space-y-1 text-caption">
          <div className="flex justify-between gap-4">
            <dt className="text-text-secondary">Subtotal</dt>
            <dd>
              {formatMoneyMinor(invoice.subtotalAmount, invoice.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-text-secondary">Shipping</dt>
            <dd>
              {formatMoneyMinor(invoice.shippingAmount, invoice.currency)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-text-secondary">Tax</dt>
            <dd>{formatMoneyMinor(invoice.taxAmount, invoice.currency)}</dd>
          </div>
          {invoice.discountAmount > 0 ? (
            <div className="flex justify-between gap-4">
              <dt className="text-text-secondary">Discount</dt>
              <dd>
                −{formatMoneyMinor(invoice.discountAmount, invoice.currency)}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      <ul className="divide-y divide-border border-t border-border">
        {invoice.lines.map((line) => (
          <li
            key={line.id}
            className="flex items-start justify-between gap-3 py-3 text-body"
          >
            <div className="min-w-0">
              <p className="font-medium text-text-primary">{line.description}</p>
              <p className="text-caption text-text-secondary">
                Qty {line.quantity}
                {line.sku ? ` · ${line.sku}` : ""}
              </p>
            </div>
            <p className="shrink-0 font-medium text-text-primary">
              {formatMoneyMinor(line.lineTotalAmount, invoice.currency)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
