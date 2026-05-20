"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, Ticket, ServerCrash, Settings, Bell, Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", href: "/", icon: LayoutDashboard },
    { name: "Tickets", href: "/tickets", icon: Ticket },
    { name: "Infrastructure", href: "/infrastructure", icon: ServerCrash },
    { name: "SLA Policies", href: "/settings", icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-950 text-slate-300">
      <div className="p-6">
        <div className="flex items-center gap-3 font-bold text-2xl text-white mb-10">
          <Activity className="w-8 h-8 text-indigo-500" />
          <span>OpsDesk</span>
        </div>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/");
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href}>
                <Button 
                  variant="ghost" 
                  className={`w-full justify-start transition-colors ${
                    isActive ? "text-white bg-indigo-600/20 hover:bg-indigo-600/30" : "hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Icon className={`w-5 h-5 mr-3 ${isActive ? "text-indigo-400" : ""}`} /> 
                  {item.name}
                </Button>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="p-6 border-t border-slate-800 mt-auto">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">FS</div>
          <div>
            <p className="text-sm font-medium text-white">IT Supervisor</p>
            <p className="text-xs text-slate-500">Online</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans overflow-hidden">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 flex-col border-r border-slate-800 z-20">
        <SidebarContent />
      </aside>

      <div className="flex-1 flex flex-col h-full min-w-0">
        {/* TOP NAVBAR */}
        <header className="h-16 md:h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shadow-sm z-10 flex-shrink-0">
          <div className="flex items-center gap-4">
            {/* MOBILE MENU TRIGGER */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-6 h-6 text-slate-800" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 border-none">
                <SidebarContent />
              </SheetContent>
            </Sheet>
            <div className="hidden md:block">
              <h2 className="text-xl font-bold text-slate-800">IT Operations Command Center</h2>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input className="pl-10 bg-slate-100 border-none focus-visible:ring-indigo-500" placeholder="Global search..." />
            </div>
            <Button variant="outline" size="icon" className="relative border-slate-200 hover:bg-slate-50">
              <Bell className="w-5 h-5 text-slate-600" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
            </Button>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-auto p-4 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}