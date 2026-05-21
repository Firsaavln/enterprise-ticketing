"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { useTickets } from "@/hooks/useTickets"; 
import CreateTicketModal from "@/components/tickets/CreateTicketModal"; // <-- Import Komponen Terpisah
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, Ticket as TicketIcon, AlertCircle, 
  CheckCircle2, Clock, Flame, ArrowUp, Minus, ArrowDown, 
  ChevronRight, SlidersHorizontal, LayoutGrid
} from "lucide-react";

export default function TicketsPage() {
  const router = useRouter();
  
  // State khusus UI (hanya search & filter)
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  
  // PANGGIL CUSTOM HOOK (Data otomatis Realtime dari Supabase)
  const { tickets, isLoading } = useTickets(filterStatus);

  // Filter pencarian lokal (Client-side)
  const filteredTickets = tickets.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    `TKT-${t.ticket_number}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Minimalist Icons Helper
  const getPriorityIcon = (priority: string) => {
    switch(priority) {
      case 'urgent': return <Flame className="w-3.5 h-3.5 mr-1.5" />;
      case 'high': return <ArrowUp className="w-3.5 h-3.5 mr-1.5" />;
      case 'medium': return <Minus className="w-3.5 h-3.5 mr-1.5" />;
      case 'low': return <ArrowDown className="w-3.5 h-3.5 mr-1.5" />;
      default: return null;
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'resolved': return <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />;
      case 'in_progress': return <Clock className="w-3.5 h-3.5 mr-1.5" />;
      default: return <AlertCircle className="w-3.5 h-3.5 mr-1.5" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-7xl mx-auto w-full animate-in fade-in duration-700 pb-10">
        
        {/* HEADER SECTION - Minimalist & Clean */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <LayoutGrid className="w-5 h-5" />
              <span className="text-sm font-semibold tracking-wider uppercase">Service Desk</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Manajemen Tiket</h1>
            <p className="text-slate-500 text-base max-w-xl leading-relaxed">
              Pantau, kelola, dan selesaikan insiden infrastruktur IT serta permintaan layanan pengguna secara real-time.
            </p>
          </div>
          
          {/* TOMBOL & MODAL CREATE TICKET (Sangat Rapi!) */}
          <CreateTicketModal onSuccess={() => {
            // Kosongkan karena realtime Supabase di useTickets otomatis memperbarui tabel
          }} />
        </div>

        {/* TOOLBAR & TABLE CONTAINER */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-[24px] overflow-hidden bg-white dark:bg-slate-950">
          
          {/* TOOLBAR */}
          <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input 
                placeholder="Cari ID tiket atau subjek..." 
                className="pl-12 bg-slate-50/80 dark:bg-slate-900 border-transparent focus-visible:border-indigo-500 focus-visible:bg-white dark:focus-visible:bg-slate-900 h-12 rounded-full transition-all text-sm w-full shadow-sm" 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
              />
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="h-12 px-4 flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-full border border-slate-100 dark:border-slate-800 text-slate-500 hidden sm:flex">
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                <span className="text-sm font-medium">Filter</span>
              </div>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-full sm:w-48 h-12 bg-slate-50 dark:bg-slate-900 border-transparent rounded-full font-medium text-slate-700 dark:text-slate-300 shadow-sm focus:ring-0 focus:border-indigo-500 transition-all">
                  <SelectValue placeholder="Semua Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-100 dark:border-slate-800 shadow-xl">
                  <SelectItem value="all" className="rounded-lg">Semua Status</SelectItem>
                  <SelectItem value="open" className="rounded-lg">Menunggu (Open)</SelectItem>
                  <SelectItem value="in_progress" className="rounded-lg">Dikerjakan</SelectItem>
                  <SelectItem value="resolved" className="rounded-lg">Selesai (Resolved)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* TABLE DATA */}
          <CardContent className="p-0 overflow-x-auto">
            {isLoading ? (
              <div className="flex justify-center items-center py-20 text-slate-400">
                 Memuat antrean tiket...
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center px-4">
                <div className="w-24 h-24 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-slate-100 dark:border-slate-800 shadow-sm">
                  <TicketIcon className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Tidak ada tiket ditemukan</h3>
                <p className="text-slate-500 mt-2 max-w-md text-base leading-relaxed">
                  Semua bersih! Tidak ada tiket yang sesuai dengan pencarian atau filter status Anda saat ini.
                </p>
              </div>
            ) : (
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow className="border-slate-100 dark:border-slate-800 hover:bg-transparent">
                    <TableHead className="px-6 py-5 font-semibold text-slate-500 text-xs uppercase tracking-widest">Tiket ID</TableHead>
                    <TableHead className="py-5 font-semibold text-slate-500 text-xs uppercase tracking-widest">Detail Layanan</TableHead>
                    <TableHead className="py-5 font-semibold text-slate-500 text-xs uppercase tracking-widest">Prioritas</TableHead>
                    <TableHead className="py-5 font-semibold text-slate-500 text-xs uppercase tracking-widest">Status</TableHead>
                    <TableHead className="py-5 font-semibold text-slate-500 text-xs uppercase tracking-widest text-right pr-8">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.map((ticket) => (
                    <TableRow 
                      key={ticket.id} 
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50 transition-colors cursor-pointer border-slate-100 dark:border-slate-800 group"
                      onClick={() => router.push(`/tickets/${ticket.id}`)}
                    >
                      <TableCell className="px-6 py-5 align-top">
                        <span className="font-mono font-semibold text-slate-500 text-sm">
                          TKT-{ticket.ticket_number}
                        </span>
                      </TableCell>
                      
                      <TableCell className="py-5 align-top">
                        <p className="font-semibold text-slate-900 dark:text-white text-base mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{ticket.title}</p>
                        <div className="flex items-center text-xs text-slate-500 font-medium">
                          <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md mr-2">{ticket.category}</span>
                          <span className="capitalize">{ticket.type.replace('_', ' ')}</span>
                        </div>
                      </TableCell>
                      
                      <TableCell className="py-5 align-top">
                        <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold capitalize border transition-colors ${
                          ticket.priority === "urgent" ? "bg-rose-50 dark:bg-rose-950/30 text-rose-600 border-rose-100 dark:border-rose-900" : 
                          ticket.priority === "high" ? "bg-orange-50 dark:bg-orange-950/30 text-orange-600 border-orange-100 dark:border-orange-900" : 
                          ticket.priority === "medium" ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 border-blue-100 dark:border-blue-900" : 
                          "bg-slate-50 dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700"
                        }`}>
                          {getPriorityIcon(ticket.priority)} {ticket.priority}
                        </div>
                      </TableCell>
                      
                      <TableCell className="py-5 align-top">
                        <div className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold capitalize border transition-colors ${
                          ticket.status === 'open' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-600 border-amber-100 dark:border-amber-900' : 
                          ticket.status === 'in_progress' ? 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 border-indigo-100 dark:border-indigo-900' : 
                          'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border-emerald-100 dark:border-emerald-900'
                        }`}>
                          {getStatusIcon(ticket.status)} {ticket.status.replace('_', ' ')}
                        </div>
                      </TableCell>
                      
                      <TableCell className="py-5 text-right pr-8 align-middle">
                        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 group-hover:border-indigo-200 dark:group-hover:border-indigo-800 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/50 transition-all shadow-sm">
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}