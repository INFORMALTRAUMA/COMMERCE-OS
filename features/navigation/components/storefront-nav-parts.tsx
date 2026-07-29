import type { NavigationItemView } from "@/features/navigation/types";

/*
 * `HeaderNavLinks` and `StorefrontFooterNav` used to live here and both were
 * removed. The footer moved to components/layout/storefront-footer.tsx, which
 * renders group hierarchy rather than printing every link at heading weight.
 * The header component was a hover-reveal mega-menu that nothing rendered; the
 * storefront header opens the Plan instead.
 */

type PreviewChromeProps = {
  items: NavigationItemView[];
  placement: string;
};

export function NavigationPreviewChrome({
  items,
  placement,
}: PreviewChromeProps) {
  return (
    <div className="space-y-6 p-6">
      <p className="text-caption text-text-secondary">
        Draft preview · {placement} · visible links only
      </p>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="border-border rounded-xl border p-3">
            <p className="text-text-primary font-medium">
              {item.label}{" "}
              <span className="text-caption text-text-secondary">
                → {item.href}
              </span>
            </p>
            {item.children.length > 0 ? (
              <ul className="border-border mt-2 space-y-1 border-l pl-4">
                {item.children.map((child) => (
                  <li
                    key={child.id}
                    className="text-caption text-text-secondary"
                  >
                    {child.label} → {child.href}
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
