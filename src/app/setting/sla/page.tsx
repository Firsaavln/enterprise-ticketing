"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Activity, ShieldCheck, Flame, ArrowUp, Minus, ArrowDown, Save } from "lucide-react";

type SLAPolicy = {
  priority: string;
  resolution_hours: number;
};

export default function SLASettingsPage() {
  const router = useRouter();
  const [policies, setPolicies] = useState<SLAPolicy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchAndVerifyAdmin = async () => {
      // 1. Verifikasi Akses Admin
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (!profile || profile.role !== "admin") {
        toast.error("Akses Ditolak", { description: "Hanya Admin yang bisa mengubah Policy SLA." });
        router.push("/tickets"); return;
      }

      // 2. Fetch Data SLA
      const { data } = await supabase.from("sla_policies").select("*").order("resolution_hours", { ascending: true });
      if (data) setPolicies(data);
      setIsLoading(false);
    };

    fetchAndVerifyAdmin();
  }, [router]);

  const handleHoursChange = (index: number, value: string) => {
    const updated = [...policies];
    updated[index].resolution_hours = parseInt(value) || 0;
    setPolicies(updated);
  };

  const saveSLAPolicies = async () => {
    setIsSaving(true);
    let hasError = false;

    // Simpan satu per satu ke database (Upsert)
    for (const policy of policies) {
      const { error } = await supabase.from("sla_policies").update({ resolution_hours: policy.resolution_hours }).eq("priority", policy.priority);
      if (error) hasError = true;
    }

    if (hasError) toast.error("Terjadi kesalahan saat menyimpan SLA.");
    else toast.success("SLA Policy berhasil diperbarui!", { description: "Konfigurasi baru akan berlaku untuk tiket yang dibuat setelah ini." });
    
    setIsSaving(false);
  };

  const getPriorityInfo = (priority: string) => {
    switch(priority) {
      case 'urgent': return { icon: <Flame className="w-5 h-5 text-rose-500" />, label: "Urgent (Kritis)", color: "text-rose-700 bg-rose-50 border-rose-200" };
      case 'high': return { icon: <ArrowUp className="w-5 h-5 text-orange-500" />, label: "High (Tinggi)", color: "text-orange-700 bg-orange-50 border-orange-200" };
      case 'medium': return { icon: <Minus className="w-5 h-5 text-blue-500" />, label: "Medium (Menengah)", color: "text-blue-700 bg-blue-50 border-blue-200" };
      case 'low': return { icon: <ArrowDown className="w-5 h-5 text-slate-500" />, label: "Low (Normal)", color: "text-slate-700 bg-slate-50 border-slate-200" };
      default: return { icon: null, label: priority, color: "" };
    }
  };

  if (isLoading) return <DashboardLayout><div className="flex h-[50vh] items-center justify-center"><Activity className="w-8 h-8 animate-spin text-indigo-500" /></div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto w-full animate-in fade-in duration-500 pt-4 pb-10">
        
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center border border-indigo-200 dark:border-indigo-800">
            <ShieldCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Konfigurasi SLA</h1>
            <p className="text-slate-500 text-sm">Service Level Agreement (Batas Waktu Resolusi)</p>
          </div>
        </div>

        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-slate-950">
          <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 p-6">
            <CardTitle className="text-lg">Target Waktu Penyelesaian</CardTitle>
            <CardDescription>
              Tentukan berapa maksimal jam (hours) yang dimiliki agen untuk menyelesaikan tiket berdasarkan tingkat prioritasnya sebelum sistem menandainya sebagai pelanggaran (Breach).
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6 md:p-8 space-y-6">
            
            {policies.map((policy, index) => {
              const info = getPriorityInfo(policy.priority);
              return (
                <div key={policy.priority} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                  <div className="flex items-center gap-4">
                    {info.icon}
                    <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">{info.label}</div>
                      <div className="text-xs text-slate-500">Target resolusi dari tiket dibuat</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <Input 
                      type="number" 
                      min="1"
                      className="w-24 text-center font-bold text-lg h-12 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      value={policy.resolution_hours}
                      onChange={(e) => handleHoursChange(index, e.target.value)}
                    />
                    <span className="text-sm font-semibold text-slate-500">Jam (Hours)</span>
                  </div>
                </div>
              );
            })}

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end">
              <Button 
                onClick={saveSLAPolicies} 
                disabled={isSaving}
                className="bg-indigo-600 hover:bg-indigo-700 text-white h-12 px-8 rounded-xl shadow-md transition-all active:scale-95"
              >
                {isSaving ? "Menyimpan Konfigurasi..." : <><Save className="w-5 h-5 mr-2" /> Simpan SLA Policy</>}
              </Button>
            </div>

          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}