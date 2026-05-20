"use client";

import { useRouter } from "next/navigation"; // <-- Tambahkan import ini di atas
import React, { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Plus } from "lucide-react";

type TicketType = {
  id: string;
  ticket_number: number;
  title: string;
  description: string;
  type: string;
  priority: string;
  status: string;
  category: string;
};

export default function TicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [newTicket, setNewTicket] = useState({
    title: "", description: "", type: "incident", priority: "medium", category: "Network",
  });

  const fetchTickets = async () => {
    let query = supabase.from('tickets').select('*').order('created_at', { ascending: false });
    if (filterStatus !== "all") query = query.eq('status', filterStatus);
    
    const { data, error } = await query;
    if (!error) setTickets(data || []);
  };

  useEffect(() => {
    fetchTickets();
    const subscription = supabase.channel('public:tickets')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => {
        fetchTickets();
      }).subscribe();
    return () => { supabase.removeChannel(subscription); };
  }, [filterStatus]); // Refresh jika filter berubah

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('tickets').insert([{ ...newTicket }]);
    if (!error) {
      setIsFormOpen(false);
      setNewTicket({ title: "", description: "", type: "incident", priority: "medium", category: "Network" });
    }
  };

  // Filter lokal untuk search bar
  const filteredTickets = tickets.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    `TKT-${t.ticket_number}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-7xl mx-auto">
        
        {/* PAGE HEADER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Tickets Management</h1>
            <p className="text-sm text-slate-500">Kelola dan pantau seluruh insiden dan permintaan layanan.</p>
          </div>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-600 hover:bg-indigo-700 w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-2" /> Buat Tiket Baru
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Formulir Tiket Baru</DialogTitle>
                <DialogDescription>Pastikan detail insiden cukup jelas untuk memudahkan proses resolusi.</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateTicket} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Judul Tiket</label>
                  <Input placeholder="Contoh: Database ERP Timeout" value={newTicket.title} onChange={(e) => setNewTicket({...newTicket, title: e.target.value})} required />
                </div>
                {/* ... (Dropdown Tipe, Prioritas, Kategori tetap sama seperti sebelumnya) ... */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Tipe</label>
                    <Select onValueChange={(val) => setNewTicket({...newTicket, type: val})} defaultValue={newTicket.type}>
                      <SelectTrigger><SelectValue placeholder="Tipe" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="incident">Incident</SelectItem>
                        <SelectItem value="service_request">Service Request</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Prioritas</label>
                    <Select onValueChange={(val) => setNewTicket({...newTicket, priority: val})} defaultValue={newTicket.priority}>
                      <SelectTrigger><SelectValue placeholder="Prioritas" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button type="submit" className="w-full bg-indigo-600 mt-6">Simpan & Terbitkan</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* DATA CARD */}
        <Card className="border-none shadow-sm">
          <CardHeader className="bg-white border-b border-slate-100 pb-4">
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input 
                  placeholder="Cari TKT- ID atau subjek..." 
                  className="pl-10" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-slate-500 hidden sm:block" />
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-full sm:w-40">
                    <SelectValue placeholder="Filter Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <Table className="min-w-[800px]">
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="px-6 h-12 font-semibold text-slate-600">ID</TableHead>
                  <TableHead className="font-semibold text-slate-600">Subjek</TableHead>
                  <TableHead className="font-semibold text-slate-600">Kategori</TableHead>
                  <TableHead className="font-semibold text-slate-600">Prioritas</TableHead>
                  <TableHead className="font-semibold text-slate-600">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
  {filteredTickets.map((ticket) => (
    <TableRow 
      key={ticket.id} 
      className="hover:bg-slate-50 transition-colors cursor-pointer" // <-- Tambahkan cursor-pointer
      onClick={() => router.push(`/tickets/${ticket.id}`)} // <-- Tambahkan onClick ini
    >
      <TableCell className="font-medium text-indigo-600 px-6">TKT-{ticket.ticket_number}</TableCell>
      <TableCell className="font-medium text-slate-800">{ticket.title}</TableCell>
      {/* ... (sisa TableCell lainnya sama persis) ... */}
    </TableRow>
  ))}
</TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}