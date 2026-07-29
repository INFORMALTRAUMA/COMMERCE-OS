import Link from "next/link";

import { Button } from "@/components/ui/button";

/**
 * Global not-found page.
 */
export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <h1 className="text-page-title font-semibold text-text-primary">
        Page not found
      </h1>
      <p className="max-w-md text-body text-text-secondary">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button asChild>
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
