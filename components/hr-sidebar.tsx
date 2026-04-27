"use client";

import * as React from "react";
import {
  IconBrain,
  IconFileDescription,
  IconUsers,
  IconInnerShadowTop,
  IconHelp,
  IconSearch,
  IconSettings,
  IconUser,
} from "@tabler/icons-react";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const data = {
  user: {
    name: "Salih Samih Akgül",
    email: "salih@mail.com",
    avatar: "",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/hr/dashboard",
      icon: IconInnerShadowTop,
    },
    {
      title: "CV Analizi",
      url: "/hr/cv-analysis",
      icon: IconFileDescription,
    },
    {
      title: "İş Eşleştirme",
      url: "/hr/job-matching",
      icon: IconUsers,
    },
    {
      title: "AI Ön Görüşme",
      url: "/hr/ai-interview",
      icon: IconBrain,
    },
    {
      title: "CV Raporları",
      url: "/hr/cv-reports",
      icon: IconFileDescription,
    },
  ],
  navSecondary: [
    {
      title: "Ayarlar",
      url: "/hr/settings",
      icon: IconSettings,
    },
    {
      title: "Destek",
      url: "/hr/help",
      icon: IconHelp,
    },
    {
      title: "Arama",
      url: "/hr/search",
      icon: IconSearch,
    },
  ],
};

export function HRSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="/hr/dashboard">
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">
                  HR Dashboard
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
