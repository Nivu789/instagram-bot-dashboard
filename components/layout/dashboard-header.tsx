"use client";

import { usePathname } from "next/navigation";

import { dashboardNavigation } from "@/config/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

export function DashboardHeader() {
  const pathname = usePathname();

  const currentPage = dashboardNavigation.find(
    (item) =>
      item.href === "/dashboard"
        ? pathname === item.href
        : pathname === item.href ||
          pathname.startsWith(`${item.href}/`)
  );

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b bg-background px-4">
      <SidebarTrigger />

      <Separator
        orientation="vertical"
        className="mr-2 data-[orientation=vertical]:h-4"
      />

      <span className="text-sm font-medium">
        {currentPage?.title || "Dashboard"}
      </span>

      <div className="ml-auto flex items-center gap-2">
        <span className="size-2 rounded-full bg-green-500" />

        <span className="hidden text-xs text-muted-foreground sm:inline">
          Admin workspace
        </span>
      </div>
    </header>
  );
}