"use client";

import * as React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarRail,
} from "@/components/ui/sidebar";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { Separator } from "@/components/ui/separator";
import { Home, Users, User, LogOut, BarChartIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/authContext";

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: Home,
    },
    {
      title: "Usuários",
      url: "/users",
      icon: Users,
    },
    {
      title: "Perfil",
      url: "/profile",
      icon: User,
    },
    {
      title: "Insights",
      url: "/insight",
      icon: BarChartIcon,
    },
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarContent>
        <NavMain items={navItems} />
      </SidebarContent>

      <SidebarFooter>
        <Separator className="my-2" />

        <NavUser
          user={{
            name: user?.username ?? "Não encontrado",
            email: user?.email ?? "",
            avatar: "",
          }}
        />

        <button
          onClick={handleLogout}
          className="text-red-400 hover:text-red-300 flex gap-2 items-center p-3 text-sm w-full text-left"
        >
          <LogOut size={18} /> Sair
        </button>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
