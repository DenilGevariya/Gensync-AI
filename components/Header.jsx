import React from "react";
import { Button } from "./ui/button";
import {
  PenBox,
  LayoutDashboard,
  FileText,
  GraduationCap,
  ChevronDown,
  StarsIcon,
  Scan,
  Map,
  History,
} from "lucide-react";
import Link from "next/link";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { checkUser } from "@/lib/checkUser";
import RoadmapDialouge from "@/app/(main)/roadmap/_components/roadmap-genrator";
import { ThemeToggle } from "./ThemeToggle";
import { MobileSidebar } from "./MobileSidebar";

export default async function Header() {
  await checkUser();
  return (
    <header className="fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center">
          <Image
            src="/logolight.png"
            alt="GensyncAI Logo"
            width={300}
            height={100}
            className="h-12 sm:h-14 py-1.5 w-auto object-contain dark:hidden"
            priority
          />
          <Image
            src="/logoff.png"
            alt="GensyncAI Logo"
            width={300}
            height={100}
            className="hidden h-12 sm:h-14 py-1.5 w-auto object-contain dark:block"
            priority
          />
        </Link>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 md:space-x-4">
          <SignedIn>
            <Link href="/dashboard" className="hidden md:inline-flex">
              <Button variant="outline" className="items-center gap-2">
                <LayoutDashboard className="h-4 w-4" />
                Industry Insights
              </Button>
            </Link>
            <RoadmapDialouge />
            {/* Growth Tools Dropdown (Desktop) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="hidden md:flex items-center gap-2">
                  <StarsIcon className="h-4 w-4" />
                  <span>Growth Tools</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem asChild>
                  <Link href="/resume" className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    My Resumes
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/ai-cover-letter"
                    className="flex items-center gap-2"
                  >
                    <PenBox className="h-4 w-4" />
                    Cover Letters
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/interview" className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Interview Prep
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/roadmap" className="flex items-center gap-2">
                    <Map className="h-4 w-4" />
                    My Roadmaps
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/resume-analyzer/upload"
                    className="flex items-center gap-2"
                  >
                    <Scan className="h-4 w-4" />
                    Analyze Resume
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    href="/resume-analyzer/dashboard"
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    Resume Analyses
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/history" className="flex items-center gap-2">
                    <History className="h-4 w-4" />
                    All History
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SignedIn>

          <SignedOut>
            <SignInButton>
              <Button variant="outline" className="hidden md:inline-flex">
                Sign In
              </Button>
            </SignInButton>
          </SignedOut>

          <ThemeToggle />

          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9 md:w-10 md:h-10",
                  userButtonPopoverCard: "shadow-xl",
                  userPreviewMainIdentifier: "font-semibold",
                },
              }}
            />
          </SignedIn>

          <MobileSidebar />
        </div>
      </nav>
    </header>
  );
}
