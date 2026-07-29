"use client";

type AuthProviderProps = {
  children: React.ReactNode;
};

/**
 * Auth provider slot — Better Auth uses cookie sessions; no client provider required.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  return <>{children}</>;
}
