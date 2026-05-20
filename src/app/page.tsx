"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner"; // <-- Import Sonner Toast
import {
  CheckCircle2,
  Clock,
  Settings,
  TrendingUp,
  RefreshCcw,
  AlertCircle
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

// --- DUMMY DATA CHARTS ---
const slaTrendData = [
  { day: "Senin", compliance: 98 },
  { day: "Selasa", compliance: 95 },
  { day: "Rabu", compliance: 99 },
  { day: "Kamis", compliance: 90 },
  { day: "Jumat", compliance: 96 },
  { day: "Sabtu", compliance: 100 },
  { day: "Minggu", compliance: 100 },
];

const ticketCategoryData = [
  { category: "Network", total: 45 },
  { category: "Hardware", total: 30 },
  { category: "Database", total: 15 },
  { category: "Software", total: 25 },
  { category: "Access", total: 55 },
];

export default function DashboardOverview() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fungsi simulasi refresh data dengan Toast
  const handleRefreshData = () => {
    setIsRefreshing(true);
    
    // Simulasi loading network 1 detik
    setTimeout(() => {
      setIsRefreshing(false);
      // Panggil toast sukses
      toast.success("Sinkronisasi Berhasil", {
        description: "Data metrik ITIL dan SLA terbaru telah dimuat.",
      });
    }, 1000);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-7xl mx-auto">
        
        {/* HEADER & ACTION */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">IT Operations Overview</h1>
            <p className="text-sm text-slate-500">Ringkasan performa resolusi dan kepatuhan SLA (Service Level Agreement).</p>
          </div>
          <Button 
            onClick={handleRefreshData} 
            disabled={isRefreshing}
            className="bg-indigo-600 hover:bg-indigo-700 w-full sm:w-auto"
          >
            <RefreshCcw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} /> 
            {isRefreshing ? "Memperbarui..." : "Refresh Data"}
          </Button>
        </div>

        {/* KPI CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-slate-500">SLA Compliance</p>
                <div className="p-2 bg-emerald-100 rounded-lg"><CheckCircle2 className="w-5 h-5 text-emerald-600" /></div>
              </div>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-slate-800">96.8%</h3>
                <span className="text-xs font-medium text-emerald-600 flex items-center"><TrendingUp className="w-3 h-3 mr-1"/> +1.2%</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Target: &gt;95.0%</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-slate-500">MTTA (Acknowledge)</p>
                <div className="p-2 bg-blue-100 rounded-lg"><Clock className="w-5 h-5 text-blue-600" /></div>
              </div>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-slate-800">12m</h3>
                <span className="text-xs font-medium text-rose-500"> -2m dari target</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Rata-rata waktu respon</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-slate-500">MTTR (Resolution)</p>
                <div className="p-2 bg-indigo-100 rounded-lg"><Settings className="w-5 h-5 text-indigo-600" /></div>
              </div>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-slate-800">2.4j</h3>
                <span className="text-xs font-medium text-emerald-600 flex items-center"><TrendingUp className="w-3 h-3 mr-1"/> Aman</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">Rata-rata waktu penyelesaian</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm ring-1 ring-rose-500/50 bg-rose-50/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-medium text-rose-600">SLA Breaches</p>
                <div className="p-2 bg-rose-100 rounded-lg"><AlertCircle className="w-5 h-5 text-rose-600" /></div>
              </div>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-bold text-rose-600">3</h3>
                <span className="text-xs font-medium text-rose-500">Insiden</span>
              </div>
              <p className="text-xs text-rose-500/80 mt-1">Melebihi batas waktu!</p>
            </CardContent>
          </Card>
        </div>

        {/* CHARTS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LINE CHART */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg text-slate-800">Tren Kepatuhan SLA</CardTitle>
              <CardDescription>Persentase tiket terselesaikan tepat waktu (7 Hari).</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={slaTrendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} domain={[80, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }}/>
                  <Line type="monotone" dataKey="compliance" name="% Compliance" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* BAR CHART */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg text-slate-800">Beban Kerja Kategori IT</CardTitle>
              <CardDescription>Distribusi tiket masuk berdasarkan klasifikasi.</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ticketCategoryData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={80} />
                  <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="total" name="Total Tiket" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

      </div>
    </DashboardLayout>
  );
}