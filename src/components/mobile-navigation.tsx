"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useRef, useState, type MouseEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useActiveSection } from "@/components/use-active-section";
import { navigation, site } from "@/content/site";
import { emailUrl } from "@/lib/contact-links";
import { cn } from "@/lib/utils";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const destination = useRef<string | null>(null);

  // The open sheet locks page scroll, which cancels a jump to a section.
  // So close first, and navigate once the sheet has gone.
  const follow = (event: MouseEvent, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    destination.current = href;
    setOpen(false);
  };
  const handleClosed = () => {
    if (destination.current) router.push(destination.current);
    destination.current = null;
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-mr-2.5 size-11 md:hidden">
          <Menu className="size-6" aria-hidden />
          <span className="sr-only">Open menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="top"
        showCloseButton={false}
        onCloseAutoFocus={handleClosed}
        className="h-dvh gap-0 bg-white overflow-y-auto border-0 duration-300 data-[state=closed]:duration-200 data-[state=open]:duration-300 motion-reduce:animate-none"
      >
        <div className="shell flex h-18 shrink-0 items-center justify-between border-b">
          <SheetTitle className="font-display text-lg tracking-tight">{site.shortName}</SheetTitle>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" className="-mr-2.5 size-11">
              <X className="size-6" aria-hidden />
              <span className="sr-only">Close menu</span>
            </Button>
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Main" className="shell flex flex-1 flex-col pt-4 pb-8">
          <Suspense>
            <MobileLinks onFollow={follow} />
          </Suspense>
          <div className="mt-auto grid gap-5 pt-10">
            <a href={emailUrl} className="text-link w-fit py-1 break-all">
              {site.email}
            </a>
            <Button asChild size="lg">
              <Link href="/#contact" onClick={(event) => follow(event, "/#contact")}>
                Let&apos;s Talk
              </Link>
            </Button>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}

function MobileLinks({ onFollow }: { onFollow: (event: MouseEvent, href: string) => void }) {
  const active = useActiveSection();

  return (
    <ul>
      {navigation.map(({ label, href, section }) => (
        <li key={section} className="border-b">
          <Link
            href={href}
            onClick={(event) => onFollow(event, href)}
            aria-current={section === active ? "true" : undefined}
            className={cn(
              "font-display flex min-h-16 items-center justify-between py-3 text-[1.75rem] leading-tight tracking-tight",
              section === active && "text-brand",
            )}
          >
            {label}
            {section === active && (
              <span aria-hidden className="size-2.5 rounded-full bg-ember" />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
