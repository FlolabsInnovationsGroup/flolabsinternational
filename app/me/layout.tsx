import type { Metadata } from "next";

/** Signed-in area: keep every /me route out of search indexes. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function MeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
