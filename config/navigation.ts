import {
  LayoutDashboard,
  Camera,
  Zap,
  MessagesSquare,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";

export const dashboardNavigation = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Instagram posts",
    href: "/dashboard/posts",
    icon: Camera,
  },
  {
    title: "Automations",
    href: "/dashboard/automations",
    icon: Zap,
  },
  {
    title: "Delivery history",
    href: "/dashboard/deliveries",
    icon: MessagesSquare,
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
];