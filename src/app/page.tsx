"use client";

import React from "react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Ticket as TicketIcon, CheckCircle2, Clock, Hourglass, 
  TrendingUp, TrendingDown
} from "lucide-react";
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { useTheme } from "next-themes";

// --- DATA ---
const volumeData = [
  { date: "May 1", tickets: 1200 }, { date: "May 8", tickets: 1800 },
  { date: "May 15", tickets: 1600 }, { date: "May 22", tickets: 2400 },
  { date: "May 29", tickets: 1900 },
];

const resolutionTimeData = [
  { name: "0 - 2 hrs", value: 35, color: "#3b82f6" }, // Blue
  { name: "2 - 6 hrs", value: 40, color: "#10b981" }, // Green
  { name: "6 - 12 hrs", value: 15, color: "#f59e0b" }, // Orange
  { name: "12+ hrs", value: 10, color: "#f43f5e" },   // Rose
];

const slaData = [
  { name: "Met", value: 2358, color: "#10b981" },     // Green
  { name: "Breached", value: 178, color: "#f43f5e" }, // Rose
  { name: "At Risk", value: 32, color: "#f59e0b" },   // Orange
];

const agents = [
  { name: "Emma Clark", resolved: 362, time: "3h 12m", satisfaction: 94 },
  { name: "Liam Wilson", resolved: 298, time: "4h 10m", satisfaction: 90 },
  { name: "Olivia Brown", resolved: 276, time: "5h 05m", satisfaction: 88 },
  { name: "Noah Davis", resolved: 243, time: "4h 45m", satisfaction: 85 },
];

export default function DashboardOverview() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const axisColor = isDark ? "#64748b" : "#94a3b8";
  const gridColor = isDark ? "#1e293b" : "#f1f5f9";

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-[1400px] mx-auto w-full animate-in fade-in duration-700 pb-10">
        
        {/* HEADER BRANDING (Mirip gambar atas) */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-t-2xl p-4 md:p-6 text-white flex flex-col md:flex-row justify-between items-center shadow-lg shadow-indigo-600/20">
          <h2 className="text-lg md:text-xl font-bold tracking-wide">ANALYTICS DASHBOARD</h2>
          <Select defaultValue="this_month">
            <SelectTrigger className="w-[140px] h-9 bg-white/20 border-none text-white focus:ring-0 backdrop-blur-sm rounded-lg mt-3 md:mt-0">
              <SelectValue placeholder="Period" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-none shadow-xl">
              <SelectItem value="this_month">This Month</SelectItem>
              <SelectItem value="last_month">Last Month</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* CONTAINER UTAMA (Background Putih, Shadow Halus) */}
        <div className="bg-white dark:bg-slate-900 rounded-b-2xl rounded-t-none -mt-6 p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-6">
          
          {/* TOP KPI CARDS (4 Kolom) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* KPI 1 */}
            <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                <TicketIcon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Tickets</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">2,568</h3>
                  <span className="text-[10px] font-bold text-emerald-500 flex items-center"><TrendingUp className="w-3 h-3 mr-0.5"/> 18.5%</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">vs last month</p>
              </div>
            </div>

            {/* KPI 2 */}
            <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Resolved Tickets</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">2,124</h3>
                  <span className="text-[10px] font-bold text-emerald-500 flex items-center"><TrendingUp className="w-3 h-3 mr-0.5"/> 22.3%</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">vs last month</p>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Avg. Resolution Time</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">4h 32m</h3>
                  <span className="text-[10px] font-bold text-emerald-500 flex items-center"><TrendingDown className="w-3 h-3 mr-0.5"/> 15.7%</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">vs last month</p>
              </div>
            </div>

            {/* KPI 4 */}
            <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                <Hourglass className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">SLA Met</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold text-slate-800 dark:text-white">92%</h3>
                  <span className="text-[10px] font-bold text-emerald-500 flex items-center"><TrendingUp className="w-3 h-3 mr-0.5"/> 8.6%</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">vs last month</p>
              </div>
            </div>

          </div>

          {/* CHARTS ROW 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* TICKET VOLUME (Area Chart) */}
            <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">Ticket Volume</h3>
                <span className="text-xs font-semibold text-slate-400 bg-slate-50 dark:bg-slate-900 px-2 py-1 rounded">Daily</span>
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={volumeData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 11 }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 11 }} tickFormatter={(val) => `${val/1000}k`} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', backgroundColor: isDark ? '#1e293b' : '#fff', color: isDark ? '#fff' : '#000', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                    <Area type="monotone" dataKey="tickets" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorTickets)" activeDot={{ r: 6, strokeWidth: 0 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* RESOLUTION TIME (Donut Chart) */}
            <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-6">Resolution Time</h3>
              <div className="flex flex-col sm:flex-row items-center justify-between h-[220px] gap-6">
                <div className="h-full w-full sm:w-1/2 relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={resolutionTimeData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                        {resolutionTimeData.map((entry, index) => ( <Cell key={`cell-${index}`} fill={entry.color} /> ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center Text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold text-slate-800 dark:text-white">4h 32m</span>
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Average</span>
                  </div>
                </div>
                
                {/* Custom Legend */}
                <div className="w-full sm:w-1/2 flex flex-col justify-center space-y-4">
                  {resolutionTimeData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{item.name}</span>
                      </div>
                      <span className="text-sm font-bold text-slate-800 dark:text-white">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* CHARTS ROW 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* AGENT PERFORMANCE (Table) */}
            <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden flex flex-col">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-4">Agent Performance</h3>
              <div className="overflow-x-auto flex-1">
                <Table className="w-full min-w-[400px]">
                  <TableHeader>
                    <TableRow className="border-none hover:bg-transparent">
                      <TableHead className="text-[10px] font-bold text-slate-400 uppercase tracking-wider h-8">Agent</TableHead>
                      <TableHead className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center h-8">Resolved</TableHead>
                      <TableHead className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center h-8">Avg. Time</TableHead>
                      <TableHead className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right pr-4 h-8">Satisfaction</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {agents.map((agent, i) => (
                      <TableRow key={i} className="border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-900/50">
                        <TableCell className="py-3 flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                            {agent.name.substring(0,2).toUpperCase()}
                          </div>
                          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{agent.name}</span>
                        </TableCell>
                        <TableCell className="py-3 text-center text-sm font-medium text-slate-600 dark:text-slate-400">{agent.resolved}</TableCell>
                        <TableCell className="py-3 text-center text-sm font-medium text-slate-600 dark:text-slate-400">{agent.time}</TableCell>
                        <TableCell className="py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{agent.satisfaction}%</span>
                            <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${agent.satisfaction}%` }}></div>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* SLA TRACKING (Half Donut) */}
            <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm flex flex-col">
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide mb-6">SLA Tracking</h3>
              <div className="flex flex-col sm:flex-row items-center justify-between flex-1 gap-6">
                
                {/* Half Donut Container */}
                <div className="h-[140px] w-full sm:w-1/2 relative flex justify-center items-end overflow-hidden pb-4">
                  <ResponsiveContainer width="120%" height="200%">
                    <PieChart>
                      <Pie 
                        data={slaData} cx="50%" cy="50%" startAngle={180} endAngle={0} innerRadius={70} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none"
                      >
                        {slaData.map((entry, index) => ( <Cell key={`cell-${index}`} fill={entry.color} /> ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute bottom-6 flex flex-col items-center pointer-events-none">
                    <span className="text-3xl font-extrabold text-slate-800 dark:text-white">92%</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">SLA Met</span>
                  </div>
                </div>

                {/* Legend Table */}
                <div className="w-full sm:w-1/2 flex flex-col justify-center space-y-4 px-4">
                  {slaData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-2xl font-bold text-slate-800 dark:text-white">{item.value.toLocaleString()}</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}