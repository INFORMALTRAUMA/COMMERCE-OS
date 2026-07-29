import type { Metadata } from "next";

import { YouPageClient } from "@/features/identity/components/you-page-client";
import { appConfig } from "@/config/app.config";

export const metadata: Metadata = {
  title: "You",
  description: `Your account options at ${appConfig.name}.`,
};

export default function YouPage() {
  return <YouPageClient />;
}
