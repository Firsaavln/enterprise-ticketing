"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LayoutDashboard,
  Ticket,
  Settings,
  Search,
  Bell,
  Activity,
  CheckCircle2,
  Clock,
  ServerCrash,
  TrendingUp,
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

// --- DUMMY DATA ---
const slaTrendData = [
  { day: "Senin", compliance: 98, breached: 2 },
  { day: "Selasa", compliance: 95, breached: 5 },
  { day: "Rabu", compliance: 99, breached: 1 },
  { day: "Kamis", compliance: 90, breached: 8 },
  { day: "Jumat", compliance: 96, breached: 3 },
  { day: "Sabtu", compliance: 100, breached: 0 },
  { day: "Minggu", compliance: 100, breached: 0 },
];

const ticketCategoryData = [
  { category: "Network", total: 45 },
  { category: "Hardware", total: 30 },
  { category: "Database", total: 15 },
  { category: "Software", total: 25 },
  { category: "Access", total: 55 },
];

const recentTickets = [
  { id: "INC-2041", title: "Switch Core Cikarang Down", type: "Incident", priority: "Urgent", status: "Open", time: "10m left" },
  { id: "SR-2042", title: "Provisioning VM Baru", type: "Service Request", priority: "Medium", status: "In Progress", time: "4h left" },
  { id: "INC-2043", title: "Latency tinggi di DB Production", type: "Incident", priority: "High", status: "Open", time: "45m left" },
  { id: "SR-2044", title: "Reset Password ERP", type: "Service Request", priority: "Low", status: "Resolved", time: "Selesai" },
];

export default function Dashboard() {
  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden font-sans">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-950 text-slate-300 flex flex-col justify-between border-r border-slate-800">
        <div className="p-6">
          <div className="flex items-center gap-3 font-bold text-2xl text-white mb-10">
            <Activity className="w-8 h-8 text-indigo-500" />
            <span>OpsDesk</span>
          </div>
          <nav className="space-y-1">
            <Button variant="ghost" className="w-full justify-start text-white bg-slate-800/50 hover:bg-slate-800">
              <LayoutDashboard className="w-5 h-5 mr-3 text-indigo-400" /> Overview
            </Button>
            <Button variant="ghost" className="w-full justify-start hover:text-white hover:bg-slate-800 transition-colors">
              <Ticket className="w-5 h-5 mr-3" /> Incidents & Requests
            </Button>
            <Button variant="ghost" className="w-full justify-start hover:text-white hover:bg-slate-800 transition-colors">
              <ServerCrash className="w-5 h-5 mr-3" /> Infrastructure
            </Button>
            <Button variant="ghost" className="w-full justify-start hover:text-white hover:bg-slate-800 transition-colors">
              <Settings className="w-5 h-5 mr-3" /> SLA Policies
            </Button>
          </nav>
        </div>
        <div className="p-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold">FS</div>
            <div>
              <p className="text-sm font-medium text-white">IT Supervisor</p>
              <p className="text-xs text-slate-500">Online</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* TOP NAVBAR */}
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shadow-sm z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-800">IT Operations Command Center</h2>
            <p className="text-sm text-slate-500">Pantau SLA dan performa infrastruktur secara real-time</p>
          </div>
          <div className="flex items-center gap-6">
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input className="pl-10 bg-slate-100 border-none focus-visible:ring-indigo-500" placeholder="Cari ID Insiden (contoh: INC-2041)..." />
            </div>
            <Button variant="outline" size="icon" className="relative border-slate-200 hover:bg-slate-50">
              <Bell className="w-5 h-5 text-slate-600" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
            </Button>
          </div>
        </header>

        {/* DASHBOARD CONTENT (SCROLLABLE) */}
        <div className="flex-1 overflow-auto p-8 bg-slate-50">
          
          {/* KPI CARDS (ITIL Focused) */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
                <p className="text-xs text-slate-400 mt-1">Rata-rata waktu respon agen</p>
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
                  <p className="text-sm font-medium text-rose-600">Active Breaches</p>
                  <div className="p-2 bg-rose-100 rounded-lg"><AlertCircleIcon className="w-5 h-5 text-rose-600" /></div>
                </div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-3xl font-bold text-rose-600">3</h3>
                  <span className="text-xs font-medium text-rose-500">Tiket</span>
                </div>
                <p className="text-xs text-rose-500/80 mt-1">SLA telah kedaluwarsa!</p>
              </CardContent>
            </Card>
          </div>

          {/* CHARTS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* LINE CHART: SLA Trend */}
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-slate-800">Tren Pemenuhan SLA (7 Hari)</CardTitle>
                <CardDescription>Persentase tiket yang diselesaikan sesuai batas waktu.</CardDescription>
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

            {/* BAR CHART: Ticket by Category */}
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg text-slate-800">Volume Tiket per Kategori IT</CardTitle>
                <CardDescription>Distribusi beban kerja berdasarkan klasifikasi sistem.</CardDescription>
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

          {/* TICKET TABLE */}
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="border-b border-slate-100 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg text-slate-800">Antrean Insiden & Request</CardTitle>
                  <CardDescription>Tiket aktif yang membutuhkan perhatian segera.</CardDescription>
                </div>
                <Button className="bg-indigo-600 hover:bg-indigo-700">Buat Tiket Baru</Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="border-slate-100">
                    <TableHead className="font-semibold text-slate-600 h-12 px-6">ID Tiket</TableHead>
                    <TableHead className="font-semibold text-slate-600">Subjek</TableHead>
                    <TableHead className="font-semibold text-slate-600">Tipe</TableHead>
                    <TableHead className="font-semibold text-slate-600">Prioritas</TableHead>
                    <TableHead className="font-semibold text-slate-600">Status</TableHead>
                    <TableHead className="font-semibold text-slate-600 text-right px-6">SLA Countdown</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentTickets.map((ticket) => (
                    <TableRow key={ticket.id} className="border-slate-100 hover:bg-slate-50/50 transition-colors">
                      <TableCell className="font-medium text-indigo-600 px-6">{ticket.id}</TableCell>
                      <TableCell className="text-slate-700 font-medium">{ticket.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-slate-500 border-slate-200 font-normal">
                          {ticket.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={`font-medium ${ticket.priority === "Urgent" ? "bg-rose-100 text-rose-700 hover:bg-rose-100" : ticket.priority === "High" ? "bg-amber-100 text-amber-700 hover:bg-amber-100" : "bg-slate-100 text-slate-700"}`}>
                          {ticket.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2 text-sm text-slate-600">
                          <span className={`w-2 h-2 rounded-full ${ticket.status === 'Open' ? 'bg-amber-500' : ticket.status === 'In Progress' ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
                          {ticket.status}
                        </span>
                      </TableCell>
                      <TableCell className={`text-right font-bold px-6 ${ticket.priority === "Urgent" || ticket.priority === "High" ? "text-rose-500" : "text-slate-600"}`}>
                        {ticket.time}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
        </div>
      </main>
    </div>
  );
}

// Komponen ikon tambahan agar tidak error
function AlertCircleIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" x2="12" y1="8" y2="12" />
      <line x1="12" x2="12.01" y1="16" y2="16" />
    </svg>
  )
}