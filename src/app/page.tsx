"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import {
  CheckCircle2, Clock, Settings, TrendingUp, RefreshCcw, AlertCircle,
  Activity, ArrowUpRight, Flame, Minus, ArrowDown, ChevronRight, LayoutGrid, CalendarDays, Download
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";

// --- DUMMY DATA CHARTS (Simulasi Data Analitik Enterprise) ---
const slaTrendData = [
  { day: "Senin", compliance: 98 }, { day: "Selasa", compliance: 95 },
  { day: "Rabu", compliance: 99 }, { day: "Kamis", compliance: 90 },
  { day: "Jumat", compliance: 96 }, { day: "Sabtu", compliance: 100 }, { day: "Minggu", compliance: 100 },
];

const ticketCategoryData = [
  { category: "Network", total: 45 }, { category: "Hardware", total: 30 },
  { category: "Database", total: 15 }, { category: "Software", total: 25 }, { category: "Access", total: 55 },
];

const priorityDistributionData = [
  { name: "Urgent", value: 12, color: "#f43f5e" }, // Rose-500
  { name: "High", value: 25, color: "#f59e0b" },   // Amber-500
  { name: "Medium", value: 45, color: "#3b82f6" }, // Blue-500
  { name: "Low", value: 18, color: "#94a3b8" },    // Slate-400
];

const recentTickets = [
  { id: "TKT-2041", title: "Switch Core Cikarang Down", type: "Incident", priority: "urgent", status: "open", time: "10m left" },
  { id: "TKT-2042", title: "Provisioning VM Baru", type: "Service Request", priority: "medium", status: "in_progress", time: "4h left" },
  { id: "TKT-2043", title: "Latency tinggi di DB Production", type: "Incident", priority: "high", status: "open", time: "45m left" },
  { id: "TKT-2044", title: "Reset Password ERP", type: "Service Request", priority: "low", status: "resolved", time: "Selesai" },
];

export default function DashboardOverview() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshData = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast.success("Sinkronisasi Berhasil", { description: "Metrik ITIL dan SLA terbaru telah dimuat dari server." });
    }, 1200);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-7xl mx-auto w-full animate-in fade-in duration-700 pb-10">
        
        {/* HEADER SECTION - Symmetrical & Clean */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <LayoutGrid className="w-5 h-5" />
              <span className="text-sm font-semibold tracking-wider uppercase">Executive Overview</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">IT Operations Dashboard</h1>
            <p className="text-slate-500 text-base max-w-xl leading-relaxed">
              Ringkasan performa resolusi insiden dan kepatuhan SLA (Service Level Agreement) secara real-time.
            </p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button variant="outline" className="hidden sm:flex h-11 px-4 rounded-full border-slate-200 text-slate-600 hover:bg-slate-50">
              <CalendarDays className="w-4 h-4 mr-2 text-slate-400" />
              7 Hari Terakhir
            </Button>
            <Button variant="outline" className="hidden sm:flex h-11 w-11 p-0 rounded-full border-slate-200 text-slate-600 hover:bg-slate-50">
              <Download className="w-4 h-4" />
            </Button>
            <Button 
              onClick={handleRefreshData} 
              disabled={isRefreshing}
              className="bg-slate-900 hover:bg-slate-800 text-white h-11 px-6 rounded-full shadow-lg shadow-slate-900/20 w-full md:w-auto transition-all active:scale-95"
            >
              <RefreshCcw className={`w-4 h-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`} /> 
              {isRefreshing ? "Menyinkronkan..." : "Refresh Data"}
            </Button>
          </div>
        </div>

        {/* 4 KPI CARDS - 4 Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* KPI 1 */}
          <Card className="border-none shadow-sm rounded-[24px] overflow-hidden group hover:shadow-md transition-shadow bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-slate-500">SLA Compliance</p>
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center group-hover:scale-110 transition-transform"><CheckCircle2 className="w-5 h-5 text-emerald-600" /></div>
              </div>
              <div className="flex items-end gap-3">
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">96.8<span className="text-2xl text-slate-400">%</span></h3>
              </div>
              <div className="mt-3 flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 w-fit px-2 py-1 rounded-md">
                <TrendingUp className="w-3.5 h-3.5 mr-1"/> +1.2% dari target &gt;95%
              </div>
            </CardContent>
          </Card>

          {/* KPI 2 */}
          <Card className="border-none shadow-sm rounded-[24px] overflow-hidden group hover:shadow-md transition-shadow bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-slate-500">MTTA (Respon)</p>
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center group-hover:scale-110 transition-transform"><Clock className="w-5 h-5 text-blue-600" /></div>
              </div>
              <div className="flex items-end gap-3">
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">12<span className="text-2xl text-slate-400">m</span></h3>
              </div>
              <div className="mt-3 flex items-center text-xs font-medium text-blue-600 bg-blue-50 w-fit px-2 py-1 rounded-md">
                <ArrowUpRight className="w-3.5 h-3.5 mr-1 rotate-180"/> Lebih cepat 3m
              </div>
            </CardContent>
          </Card>

          {/* KPI 3 */}
          <Card className="border-none shadow-sm rounded-[24px] overflow-hidden group hover:shadow-md transition-shadow bg-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-slate-500">MTTR (Resolusi)</p>
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center group-hover:scale-110 transition-transform"><Settings className="w-5 h-5 text-indigo-600" /></div>
              </div>
              <div className="flex items-end gap-3">
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">2.4<span className="text-2xl text-slate-400">h</span></h3>
              </div>
              <div className="mt-3 flex items-center text-xs font-medium text-indigo-600 bg-indigo-50 w-fit px-2 py-1 rounded-md">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1"/> Dalam batas aman
              </div>
            </CardContent>
          </Card>

          {/* KPI 4 */}
          <Card className="border-none shadow-sm rounded-[24px] overflow-hidden group hover:shadow-md transition-shadow bg-rose-50/50 relative border border-rose-100">
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-bl-full -mr-4 -mt-4"></div>
            <CardContent className="p-6 relative z-10">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm font-semibold text-rose-700">Active Breaches</p>
                <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center group-hover:scale-110 transition-transform"><AlertCircle className="w-5 h-5 text-rose-600" /></div>
              </div>
              <div className="flex items-end gap-3">
                <h3 className="text-4xl font-extrabold text-rose-600 tracking-tight">3</h3>
              </div>
              <div className="mt-3 flex items-center text-xs font-bold text-rose-700 bg-rose-100 w-fit px-2 py-1 rounded-md">
                <AlertCircle className="w-3.5 h-3.5 mr-1"/> SLA Kedaluwarsa!
              </div>
            </CardContent>
          </Card>

        </div>

        {/* MIDDLE CHARTS ROW - 2 Columns Symmetrical */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* LINE CHART */}
          <Card className="border border-slate-100 shadow-sm rounded-[24px] bg-white overflow-hidden">
            <CardHeader className="p-6 border-b border-slate-50">
              <CardTitle className="text-lg text-slate-800">Tren Kepatuhan SLA</CardTitle>
              <CardDescription>Persentase tiket yang diselesaikan dalam tenggat waktu.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={slaTrendData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} domain={[80, 100]} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 'bold' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '13px' }}/>
                  <Line type="monotone" dataKey="compliance" name="Kepatuhan SLA (%)" stroke="#4f46e5" strokeWidth={4} dot={{ r: 0 }} activeDot={{ r: 6, fill: '#4f46e5', stroke: '#fff', strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* BAR CHART */}
          <Card className="border border-slate-100 shadow-sm rounded-[24px] bg-white overflow-hidden">
            <CardHeader className="p-6 border-b border-slate-50">
              <CardTitle className="text-lg text-slate-800">Beban Kerja Kategori IT</CardTitle>
              <CardDescription>Distribusi tiket masuk berdasarkan klasifikasi sistem.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ticketCategoryData} margin={{ top: 10, right: 30, bottom: 0, left: 0 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis dataKey="category" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={80} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                  />
                  <Bar dataKey="total" name="Total Tiket" fill="#0ea5e9" radius={[0, 6, 6, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* BOTTOM ROW - Table (Span 2) & Donut Chart (Span 1) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* RECENT TICKETS TABLE (Span 2) */}
          <Card className="lg:col-span-2 border border-slate-100 shadow-sm rounded-[24px] bg-white overflow-hidden flex flex-col">
            <CardHeader className="p-6 border-b border-slate-50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg text-slate-800">Insiden & Request Terkini</CardTitle>
                <CardDescription>Tiket terbaru yang masuk ke antrean operasional.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 font-medium">
                Lihat Semua <ArrowUpRight className="w-4 h-4 ml-1" />
              </Button>
            </CardHeader>
            <CardContent className="p-0 flex-1">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="border-slate-100">
                    <TableHead className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">ID</TableHead>
                    <TableHead className="py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Subjek</TableHead>
                    <TableHead className="py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Prioritas</TableHead>
                    <TableHead className="py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right pr-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTickets.map((ticket) => (
                    <TableRow key={ticket.id} className="border-slate-100 hover:bg-slate-50/50 transition-colors group cursor-pointer">
                      <TableCell className="px-6 py-4">
                        <span className="font-bold text-slate-700">{ticket.id}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{ticket.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{ticket.type}</p>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className={`capitalize font-bold border ${
                          ticket.priority === "urgent" ? "text-rose-600 border-rose-200 bg-rose-50" : 
                          ticket.priority === "high" ? "text-amber-600 border-amber-200 bg-amber-50" : 
                          ticket.priority === "medium" ? "text-blue-600 border-blue-200 bg-blue-50" : 
                          "text-slate-600 border-slate-200 bg-slate-50"
                        }`}>
                          {ticket.priority}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-right pr-6">
                        <span className="flex items-center justify-end gap-2 text-sm font-semibold text-slate-700 capitalize">
                          <span className={`w-2 h-2 rounded-full shadow-sm ${
                            ticket.status === 'open' ? 'bg-amber-400' : 
                            ticket.status === 'in_progress' ? 'bg-blue-500' : 'bg-emerald-500'
                          }`}></span>
                          {ticket.status.replace('_', ' ')}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* INSIGHT: PRIORITY DISTRIBUTION DONUT (Span 1) */}
          <Card className="border border-slate-100 shadow-sm rounded-[24px] bg-white overflow-hidden flex flex-col">
            <CardHeader className="p-6 border-b border-slate-50">
              <CardTitle className="text-lg text-slate-800">Distribusi Prioritas</CardTitle>
              <CardDescription>Komposisi tingkat urgensi tiket aktif.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 flex-1 flex flex-col items-center justify-center">
              <div className="h-[220px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={priorityDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {priorityDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} 
                      itemStyle={{ fontWeight: 'bold' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Text inside Donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-extrabold text-slate-800">100</span>
                  <span className="text-xs font-semibold text-slate-400">Total Tiket</span>
                </div>
              </div>
              
              {/* Custom Legend */}
              <div className="w-full grid grid-cols-2 gap-3 mt-4">
                {priorityDistributionData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm font-medium text-slate-600">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>

      </div>
    </DashboardLayout>
  );
}