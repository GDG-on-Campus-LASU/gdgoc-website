"use client";

import { useRouter } from "next/navigation";

export function RetryButton() {
  const router = useRouter();
  return <button className="cursor-pointer underline underline-offset-4" type="button" onClick={() => router.refresh()}>Try again</button>;
}
