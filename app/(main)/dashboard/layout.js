import { Button } from "@/components/ui/button";
import Link from "next/link";
import React from "react";

const Layout = ({ children }) => {
  return (
    <div className="px-5">
      <div className="flex flex-col items-start md:flex-row sm:flex-row xl:flex-row md:items-center justify-between mb-5">
        <h1 className="text-6xl font-bold gradianet-title">
          Industry Insights
        </h1>
        <Link href="/onboarding">
          <Button size="lg" variant="outline" className="px-8 mt-3 mb-2">
            Change Industry
          </Button>
        </Link>
      </div>
      {children}
    </div>
  );
};

export default Layout;
