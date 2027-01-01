import { Suspense, type ReactNode } from "react";

import { AuthLinkForwarder } from "@/components/auth-link-forwarder";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { TopBar } from "@/components/top-bar";
import { WhatsAppButton } from "@/components/whatsapp-button";

/** The header and footer around every public page. The dashboard has its own. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthLinkForwarder />
      <TopBar />
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>
      <Suspense>
        <WhatsAppButton />
      </Suspense>
      <Footer />
    </>
  );
}
