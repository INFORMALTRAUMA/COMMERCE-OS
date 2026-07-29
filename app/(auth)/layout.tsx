/**
 * Auth route group — pages own their chrome.
 * Sign-in is a split composition; other auth pages use AuthCard centering.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-dvh bg-background">{children}</div>;
}
