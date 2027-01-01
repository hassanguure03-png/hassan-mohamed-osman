import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: null,
  alternates: { canonical: null },
  robots: { index: false, follow: false },
};

/** The dashboard is in Somali, for the site owner. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" lang="so" tabIndex={-1} className="flex-1 focus:outline-none">
      {children}
    </main>
  );
}
