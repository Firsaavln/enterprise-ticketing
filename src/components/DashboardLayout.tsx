"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Activity, LayoutDashboard, Ticket, ServerCrash, Settings, Bell, Search, Menu, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  
  // State untuk menyimpan data user yang sedang login
  const [userMetadata, setUserMetadata] = useState<{ email: string; fullName: string } | null>(null);

  // Fungsi untuk mengambil sesi user saat komponen pertama kali dirender
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserMetadata({
          email: user.email || "No Email",
          // Mengambil full_name dari metadata saat register, fallback ke email jika kosong
          fullName: user.user_metadata?.full_name || user.email?.split('@')[0] || "User",
        });
      }
    };
    fetchUser();
  }, []);

  // Fungsi Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Gagal logout: " + error.message);
    } else {
      toast.success("Berhasil keluar dari sistem.");
      router.push("/login"); // Alihkan ke halaman login
    }
  };

  const navItems = [
    { name: "Overview", href: "/", icon: LayoutDashboard },
    { name: "Tickets", href: "/tickets", icon: Ticket },
    { name: "Infrastructure", href: "/infrastructure", icon: ServerCrash },
    { name: "SLA Policies", href: "/settings", icon: Settings },
  ];

  // Ekstrak inisial nama (Misal: "Firsawanto Saputra" -> "FS")
  const getInitials = (name: string) => {
    const names = name.split(" ");
    if (names.length >= 2) {
      return (names[0][0] + names[names.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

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
      
      {/* BAGIAN BAWAH SIDEBAR: Profil User & Logout */}
      <div className="p-6 border-t border-slate-800 mt-auto flex flex-col gap-4">
        {userMetadata ? (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold shrink-0">
              {getInitials(userMetadata.fullName)}
            </div>
            <div className="truncate">
              <p className="text-sm font-medium text-white truncate">{userMetadata.fullName}</p>
              <p className="text-xs text-slate-500 truncate">{userMetadata.email}</p>
            </div>
          </div>
        ) : (
          <div className="animate-pulse flex items-center gap-3">
             <div className="w-10 h-10 rounded-full bg-slate-800"></div>
             <div className="flex-1 space-y-2">
                <div className="h-3 bg-slate-800 rounded w-3/4"></div>
                <div className="h-3 bg-slate-800 rounded w-1/2"></div>
             </div>
          </div>
        )}
        
        <Button 
          variant="ghost" 
          onClick={handleLogout}
          className="w-full justify-start text-rose-400 hover:text-rose-300 hover:bg-rose-400/10 transition-colors"
        >
          <LogOut className="w-4 h-4 mr-3" /> Sign Out
        </Button>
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