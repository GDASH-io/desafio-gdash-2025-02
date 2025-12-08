// src/components/layout/DashboardLayout.tsx

import { AppSidebar } from "@/components/app-sidebar";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator"; // Usando o import correto do shadcn
import React from "react";

// Defina a interface para receber o conteúdo da página e o título/breadcrumb, se desejar
interface SidebarLayoutProps {
  children: React.ReactNode;
  pageTitle: string; // Para o Breadcrumb
}

export const SidebarLayout: React.FC<SidebarLayoutProps> = ({
  children,
  pageTitle,
}) => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{pageTitle}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        {/* Aqui injetamos o conteúdo específico da página */}
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0 overflow-x-hidden max-w-full">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
};
