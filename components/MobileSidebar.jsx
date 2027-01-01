"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { SignedIn, SignedOut } from "@clerk/nextjs";
import {
  FileText,
  GraduationCap,
  History,
  Home,
  LayoutDashboard,
  LogIn,
  Map,
  Menu,
  PenBox,
  Scan,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

const signedInLinks = [
  {
    group: "Overview",
    items: [
      { href: "/dashboard", label: "Industry Insights", icon: LayoutDashboard },
      { href: "/onboarding", label: "Profile & Industry", icon: UserCheck },
    ],
  },
  {
    group: "Growth Tools",
    items: [
      { href: "/resume", label: "My Resumes", icon: FileText },
      { href: "/ai-cover-letter", label: "Cover Letters", icon: PenBox },
      { href: "/interview", label: "Interview Prep", icon: GraduationCap },
      { href: "/roadmap", label: "My Roadmaps", icon: Map },
      { href: "/resume-analyzer/upload", label: "Analyze Resume", icon: Scan },
      {
        href: "/resume-analyzer/dashboard",
        label: "Resume Analyses",
        icon: FileText,
      },
      { href: "/history", label: "All History", icon: History },
    ],
  },
];

const signedOutLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/sign-in", label: "Sign In", icon: LogIn },
  { href: "/sign-up", label: "Sign Up", icon: UserPlus },
];

export function MobileSidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="md:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </DialogPrimitive.Trigger>

      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 md:hidden" />

        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r bg-background shadow-2xl duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left md:hidden"
        >
          <div className="flex h-16 items-center justify-between border-b px-4">
            <DialogPrimitive.Title className="sr-only">
              Navigation Menu
            </DialogPrimitive.Title>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center"
            >
              <Image
                src="/logolight.png"
                alt="GensyncAI Logo"
                width={180}
                height={60}
                className="h-10 w-auto object-contain dark:hidden"
              />
              <Image
                src="/logoff.png"
                alt="GensyncAI Logo"
                width={180}
                height={60}
                className="hidden h-10 w-auto object-contain dark:block"
              />
            </Link>

            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Close menu">
                <X className="h-5 w-5" />
              </Button>
            </DialogPrimitive.Close>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            <SignedIn>
              {signedInLinks.map((section) => (
                <div key={section.group} className="space-y-1.5">
                  <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {section.group}
                  </p>
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                            active
                              ? "bg-primary text-primary-foreground shadow-xs"
                              : "text-foreground/80 hover:bg-accent hover:text-accent-foreground"
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </SignedIn>

            <SignedOut>
              <div className="space-y-1">
                {signedOutLinks.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-foreground/80 hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </SignedOut>
          </nav>

          <Separator />
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm text-muted-foreground">Theme</span>
            <ThemeToggle />
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
