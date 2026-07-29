import "server-only";

import { cookies } from "next/headers";

import { cartConfig } from "@/config/cart.config";

export async function readGuestToken(): Promise<string | null> {
  const jar = await cookies();
  const value = jar.get(cartConfig.guestCookieName)?.value?.trim();
  return value || null;
}

export async function writeGuestToken(token: string): Promise<void> {
  const jar = await cookies();
  jar.set(cartConfig.guestCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: cartConfig.guestCookieMaxAgeSec,
  });
}

export async function clearGuestToken(): Promise<void> {
  const jar = await cookies();
  jar.delete(cartConfig.guestCookieName);
}

export function createGuestToken(): string {
  return crypto.randomUUID();
}
