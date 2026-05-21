"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { 
  Activity, LayoutDashboard, Ticket, ServerCrash, Settings, 
  Bell, Search, Menu, LogOut, ChevronLeft, ChevronRight, Sun, Moon 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  
  const [userMetadata, setUserMetadata] = useState<{ email: string; fullName: string } | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false); // State untuk Sidebar Toggle

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserMetadata({
          email: user.email || "No Email",
          fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || "User",
        });
      }
    };
    fetchUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const navItems = [
    { name: "Overview", href: "/", icon: LayoutDashboard },
    { name: "Tickets", href: "/tickets", icon: Ticket },
    { name: "Infrastructure", href: "/infrastructure", icon: ServerCrash },
    { name: "SLA Policies", href: "/settings", icon: Settings },
  ];

  const getInitials = (name: string) => name.substring(0, 2).toUpperCase();

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300">
      <div className={`p-5 flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} mb-6`}>
        <div className="flex items-center gap-3 font-bold text-xl text-slate-900 dark:text-white">
          <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-indigo-200 dark:shadow-none shrink-0">
            <Activity className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-indigo-500 dark:from-indigo-400 dark:to-blue-400">OpsDesk</span>}
        </div>
      </div>

      <nav className="space-y-1.5 px-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (pathname.startsWith(item.href) && item.href !== "/");
          const Icon = item.icon;
          return (
            <Link key={item.name} href={item.href}>
              <div className={`w-full flex items-center rounded-xl transition-all cursor-pointer ${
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
        {/* Theme Toggle Button */}
        <div className={`flex items-center rounded-xl p-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-all ${isCollapsed ? 'justify-center' : 'justify-start'}`}
             onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          {!isCollapsed && <span className="ml-3 font-medium">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
        </div>

        {/* User Profile */}
        <div className={`flex items-center rounded-xl p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-xs shrink-0">
            {userMetadata ? getInitials(userMetadata.fullName) : "AD"}
          </div>
          {!isCollapsed && (
            <div className="truncate flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{userMetadata?.fullName || "Loading..."}</p>
              <p className="text-xs text-slate-500 truncate">Administrator</p>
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
    <div className="flex h-screen w-full bg-[#f8f9fc] dark:bg-slate-950 font-sans overflow-hidden transition-colors duration-300">
      
      {/* DESKTOP SIDEBAR */}
      <aside className={`hidden md:flex flex-col border-r border-slate-200 dark:border-slate-800 z-20 relative transition-all duration-300 ease-in-out ${isCollapsed ? 'w-20' : 'w-64'}`}>
        <SidebarContent />
        {/* Toggle Collapse Button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-8 w-6 h-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center text-slate-500 hover:text-indigo-600 shadow-sm z-30 transition-transform hover:scale-110"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </aside>

      <div className="flex-1 flex flex-col h-full min-w-0">
        {/* TOP NAVBAR */}
        <header className="h-16 md:h-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 z-10 flex-shrink-0">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-6 h-6 text-slate-800 dark:text-slate-200" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 border-none">
                <SidebarContent />
              </SheetContent>
            </Sheet>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input className="pl-10 bg-slate-100 dark:bg-slate-900 border-transparent rounded-full h-10 text-sm focus-visible:ring-indigo-500" placeholder="Search everywhere..." />
            </div>
            <Button variant="outline" size="icon" className="relative rounded-full border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white dark:border-slate-900"></span>
            </Button>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 overflow-auto p-4 md:p-8 custom-scrollbar">
          {children}
        </main>
      </div>
    </div>
  );
}