"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import {
  IconCamera,
  IconChartBar,
  IconDashboard,
  IconDatabase,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconInnerShadowTop,
  IconListDetails,
  IconReport,
  IconSearch,
  IconSettings,
  IconUsers,
  IconTargetArrow,
  IconAd,
  IconBulb,
  IconTestPipe,
} from "@tabler/icons-react";

import { NavDocuments } from "@/components/nav-documents";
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

const industrialData = {
  user: {
    name: "Salih Samih Akgül",
    email: "salih@mail.com",
    avatar: "",
  },
  navMain: [
    {
      title: "Anomali Tespiti",
      url: "/industrial/anomaly",
      icon: IconDashboard,
    },
    {
      title: "Ömür Tahmini",
      url: "/industrial/rulpredict",
      icon: IconListDetails,
    },
    {
      title: "Raporlar",
      url: "/industrial/reports",
      icon: IconChartBar,
    },
    {
      title: "Acil Çağrılar",
      url: "/industrial/emergency",
      icon: IconFolder,
    },
  ],
  navClouds: [
    {
      title: "Capture",
      icon: IconCamera,
      isActive: true,
      url: "/industrial/capture",
      items: [
        {
          title: "Active Proposals",
          url: "/industrial/capture/active",
        },
        {
          title: "Archived",
          url: "/industrial/capture/archived",
        },
      ],
    },
    {
      title: "Proposal",
      icon: IconFileDescription,
      url: "/industrial/proposal",
      items: [
        {
          title: "Active Proposals",
          url: "/industrial/proposal/active",
        },
        {
          title: "Archived",
          url: "/industrial/proposal/archived",
        },
      ],
    },
    {
      title: "Prompts",
      icon: IconFileAi,
      url: "/industrial/prompts",
      items: [
        {
          title: "Active Proposals",
          url: "/industrial/prompts/active",
        },
        {
          title: "Archived",
          url: "/industrial/prompts/archived",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Ayarlar",
      url: "/industrial/settings",
      icon: IconSettings,
    },
    {
      title: "Destek",
      url: "/industrial/help",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "/industrial/search",
      icon: IconSearch,
    },
  ],
  documents: [
    {
      name: "Scada Verileri",
      url: "/industrial/data-library",
      icon: IconDatabase,
    },
    {
      name: "Yapay Zeka Asistanı",
      url: "/industrial/ai-assistant",
      icon: IconFileWord,
    },
  ],
};

const socialAdData = {
  user: {
    name: "Salih Samih Akgül",
    email: "salih@mail.com",
    avatar: "",
  },
  navMain: [
    {
      title: "Rakip Analizi",
      url: "/social-ad/competitor-analysis",
      icon: IconTargetArrow,
    },
    {
      title: "Reklam Analizi",
      url: "/social-ad/ad-analysis",
      icon: IconAd,
    },
    {
      title: "ROI Hesaplayıcı",
      url: "/social-ad/campaign-builder",
      icon: IconBulb,
    },
    {
      title: "Reklam Testi",
      url: "/social-ad/ad-testing",
      icon: IconTestPipe,
    },
  ],
  navSecondary: [
    {
      title: "Ayarlar",
      url: "/social-ad/settings",
      icon: IconSettings,
    },
    {
      title: "Destek",
      url: "/social-ad/help",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "/social-ad/search",
      icon: IconSearch,
    },
  ],
  documents: [
    {
      name: "Reklam Kütüphanesi",
      url: "/social-ad/ad-library",
      icon: IconDatabase,
    },
    {
      name: "Yapay Zeka Asistanı",
      url: "/social-ad/ai-assistant",
      icon: IconFileWord,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const isSocialAd = pathname?.startsWith("/social-ad");
  const data = isSocialAd ? socialAdData : industrialData;
  const dashboardUrl = isSocialAd ? "/social-ad/dashboard" : "/industrial/dashboard";

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href={dashboardUrl}>
                <IconInnerShadowTop className="!size-5" />
                <span className="text-base font-semibold">
                  Cortex Dashboard
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        {!isSocialAd && <NavDocuments items={data.documents} />}
        {isSocialAd && <NavDocuments items={data.documents} />}
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
