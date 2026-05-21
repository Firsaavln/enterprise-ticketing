"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { 
  Activity, LayoutDashboard, Ticket, ServerCrash, Settings, 
  Bell, Search, Menu, LogOut, ChevronLeft, ChevronRight, Sun, Moon,
  Users, ShieldCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  
  const [userMetadata, setUserMetadata] = useState<{ email: string; fullName: string; role: string } | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      
      const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).single();
      
      setUserMetadata({
        email: user.email || "No Email",
        fullName: profile?.full_name || user.email?.split('@')[0] || "User",
        role: profile?.role || "user",
      });
    };
    fetchUser();
  }, [router]);

  // NAVIGASI DINAMIS BERDASARKAN ROLE
  const navItems = useMemo(() => {
    const baseItems = [
      { name: "Overview", href: "/", icon: LayoutDashboard },
      { name: "Tickets", href: "/tickets", icon: Ticket },
    ];

    if (userMetadata?.role === 'admin') {
      return [
        ...baseItems,
        { name: "User Management", href: "/users", icon: Users },
        { name: "SLA Settings", href: "/settings/sla", icon: ShieldCheck },
      ];
    }
    return baseItems;
  }, [userMetadata?.role]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-r border-slate-100 dark:border-slate-800">
      <div className={`p-5 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} mb-6`}>
        <div className="flex items-center gap-3 font-bold text-xl text-slate-900 dark:text-white">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center shadow-md shrink-0">
            <Activity className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-indigo-500">OpsDesk</span>}
        </div>
      </div>

      <nav className="space-y-1.5 px-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/");
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href}>
              <div className={`w-full flex items-center rounded-xl transition-all ${
                isActive 
                  ? "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 font-semibold" 
                  : "hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 font-medium"
              } ${isCollapsed ? 'justify-center p-3' : 'px-4 py-3'}`}>
                <Icon className={`w-5 h-5 ${isCollapsed ? '' : 'mr-3'} ${isActive ? "text-indigo-600 dark:text-indigo-400" : ""}`} /> 
                {!isCollapsed && item.name}
              </div>
            </Link>
          );
        })}
      </nav>
      
      <div className="mt-auto px-3 pb-4 flex flex-col gap-2">
        <div className={`flex items-center rounded-xl p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 hover:text-slate-900 transition-all ${isCollapsed ? 'justify-center' : 'justify-start'}`}
             onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {!isCollapsed && <span className="ml-3 font-medium">Toggle Theme</span>}
        </div>

        <div className={`flex items-center rounded-xl p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-xs shrink-0">
            {userMetadata?.fullName.substring(0, 2).toUpperCase()}
          </div>
          {!isCollapsed && (
            <div className="truncate flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{userMetadata?.fullName}</p>
              <p className="text-xs text-slate-500 uppercase font-semibold">{userMetadata?.role}</p>
            </div>
          )}
        </div>
        
        <Button variant="ghost" onClick={handleLogout} className={`w-full text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl ${isCollapsed ? 'justify-center px-0' : 'justify-start'}`}>
          <LogOut className={`w-5 h-5 ${isCollapsed ? '' : 'mr-3'}`} /> {!isCollapsed && "Logout"}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen w-full bg-[#f8f9fc] dark:bg-slate-950 font-sans overflow-hidden">
      <aside className={`hidden md:flex flex-col z-20 relative transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
        <SidebarContent />
        <button onClick={() => setIsCollapsed(!isCollapsed)} className="absolute -right-3 top-8 w-6 h-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center text-slate-500 hover:text-indigo-600 shadow-sm z-30 transition-transform hover:scale-110">
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>

      <div className="flex-1 flex flex-col h-full min-w-0">
        <header className="h-16 md:h-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 z-10">
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild><Button variant="ghost" size="icon"><Menu className="w-6 h-6" /></Button></SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 border-none"><SidebarContent /></SheetContent>
            </Sheet>
          </div>
          <div className="hidden md:block"></div>
          <div className="flex items-center gap-4">
             <Button variant="outline" size="icon" className="rounded-full relative">
               <Bell className="w-5 h-5" /><span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
             </Button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}