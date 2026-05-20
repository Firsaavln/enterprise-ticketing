"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Activity, 
  Loader2, 
  Mail, 
  Lock, 
  ShieldCheck, 
  Zap, 
  LifeBuoy,
  ArrowRight
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error("Gagal masuk. Periksa kembali email dan kata sandi Anda.");
    } else {
      toast.success("Autentikasi berhasil! Mengalihkan...");
      router.push("/"); 
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex bg-white font-sans overflow-hidden">
      
      {/* SISI KIRI: Branding & Informasi (Tersembunyi di HP, Tampil di Layar Besar) */}
      <div className="hidden lg:flex w-1/2 bg-slate-950 text-white flex-col justify-between p-12 relative overflow-hidden">
        {/* Dekorasi Background */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-indigo-600/20 blur-[120px]"></div>
          <div className="absolute top-[60%] -right-[20%] w-[60%] h-[60%] rounded-full bg-blue-600/20 blur-[100px]"></div>
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
            <Activity className="w-7 h-7 text-white" />
          </div>
          <span className="text-3xl font-extrabold tracking-tight">OpsDesk</span>
        </div>

        {/* Konten Tengah */}
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight mb-6">
            Enterprise IT Service Management.
          </h1>
          <p className="text-slate-400 text-lg mb-10 leading-relaxed">
            Platform terpadu untuk memantau insiden, merespons permintaan layanan, dan menjaga SLA infrastruktur perusahaan Anda tetap hijau.
          </p>

          {/* Trust Signals / Fitur */}
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-slate-800/50 rounded-lg border border-slate-800">
                <Zap className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Real-time Synchronization</h4>
                <p className="text-sm text-slate-500">Pembaruan status seketika tanpa refresh.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-slate-800/50 rounded-lg border border-slate-800">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">Enterprise Grade Security</h4>
                <p className="text-sm text-slate-500">Dilindungi enkripsi berlapis & Role-Based Access.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-slate-800/50 rounded-lg border border-slate-800">
                <LifeBuoy className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-200">ITIL Aligned Workflows</h4>
                <p className="text-sm text-slate-500">Standar operasional global untuk IT Helpdesk.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Kiri */}
        <div className="relative z-10 text-sm text-slate-500">
          &copy; {new Date().getFullYear()} IT Operations Department. All rights reserved.
        </div>
      </div>


      {/* SISI KANAN: Form Login (Full Width di HP) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 bg-slate-50 lg:bg-white relative">
        
        <div className="w-full max-w-[420px] space-y-8">
          
          {/* Header Form (Muncul Logo di HP) */}
          <div className="text-center lg:text-left">
            <div className="flex lg:hidden justify-center items-center gap-2 mb-8">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight">OpsDesk</span>
            </div>

            <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Selamat Datang</h2>
            <p className="text-slate-500 mt-2">Silakan masuk menggunakan akun korporat Anda untuk melanjutkan ke dashboard.</p>
          </div>

          {/* Form Utama */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-5">
              
              {/* Input Email dengan Ikon */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 font-semibold">Email Perusahaan</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="nama@perusahaan.com" 
                    className="pl-11 h-12 bg-white border-slate-200 focus-visible:ring-indigo-600 transition-shadow rounded-xl"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
              </div>

              {/* Input Password dengan Ikon */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-slate-700 font-semibold">Kata Sandi</Label>
                  <a href="#" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
                    Lupa sandi?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="••••••••" 
                    className="pl-11 h-12 bg-white border-slate-200 focus-visible:ring-indigo-600 transition-shadow rounded-xl"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-base font-semibold rounded-xl shadow-lg shadow-indigo-200 transition-all group" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Mengautentikasi...
                </>
              ) : (
                <div className="flex items-center justify-center w-full">
                  Masuk ke Sistem
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </div>
              )}
            </Button>
          </form>

          {/* Pemberitahuan Tidak Ada Fitur Register */}
          <div className="mt-8 pt-6 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-500">
              Belum memiliki akun? <br className="sm:hidden" />
              <span className="text-slate-700 font-medium mt-1 inline-block">Hubungi IT Administrator untuk pembuatan akun.</span>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}