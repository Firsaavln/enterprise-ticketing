"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea"; // <-- Komponen baru untuk input komentar
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Clock, Activity, MessageSquare, Send } from "lucide-react";

type TicketType = {
  id: string;
  ticket_number: number;
  title: string;
  description: string;
  type: string;
  priority: string;
  status: string;
  category: string;
  created_at: string;
};

// Tipe Data untuk Komentar
type CommentType = {
  id: string;
  content: string;
  created_at: string;
  // Karena kita belum set Auth penuh, kita buat dummy author sementara. 
  // Nantinya ini diambil dari relasi (JOIN) ke tabel profiles.
  author_name?: string; 
};

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;

  const [ticket, setTicket] = useState<TicketType | null>(null);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Fungsi Fetch Tiket dan Komentarnya
  const fetchTicketData = async () => {
    setIsLoading(true);
    
    // 1. Ambil data tiket
    const { data: ticketData, error: ticketError } = await supabase
      .from('tickets')
      .select('*')
      .eq('id', ticketId)
      .single();
    
    if (ticketError) {
      toast.error("Gagal memuat detail tiket!");
      router.push('/tickets');
      return;
    }
    setTicket(ticketData);

    // 2. Ambil data komentar yang berelasi dengan tiket ini
    const { data: commentsData } = await supabase
      .from('ticket_comments')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true }); // Yang paling lama di atas

    if (commentsData) setComments(commentsData);
    
    setIsLoading(false);
  };

  useEffect(() => {
    if (ticketId) fetchTicketData();
    
    // Subscribe Realtime untuk Tiket & Komentar!
    const channel = supabase.channel(`room_${ticketId}`)
      // Listener 1: Kalau tiket diubah statusnya
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'tickets', filter: `id=eq.${ticketId}` }, (payload) => {
        setTicket(payload.new as TicketType);
      })
      // Listener 2: Kalau ada komentar baru masuk
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ticket_comments', filter: `ticket_id=eq.${ticketId}` }, (payload) => {
        setComments(current => [...current, payload.new as CommentType]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [ticketId]);

  // Fungsi Update Status
  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    const { error } = await supabase.from('tickets').update({ status: newStatus }).eq('id', ticketId);
    if (error) toast.error("Gagal mengubah status!");
    else toast.success(`Status diubah menjadi ${newStatus.replace('_', ' ')}`);
    setIsUpdating(false);
  };

  // Fungsi Kirim Komentar
  const handleSendComment = async () => {
    if (!newComment.trim()) return; // Jangan kirim kalau kosong
    setIsSending(true);

    const { error } = await supabase
      .from('ticket_comments')
      .insert([{ 
        ticket_id: ticketId, 
        content: newComment,
        // user_id akan ditambahkan nanti saat Supabase Auth aktif.
      }]);

    if (error) {
      toast.error("Gagal mengirim pesan!");
    } else {
      setNewComment(""); // Kosongkan input
      // Kita tidak perlu panggil fetch() lagi, karena Realtime Listener otomatis akan menambahkan pesan baru ke UI.
    }
    setIsSending(false);
  };

  if (isLoading) return (
    <DashboardLayout>
      <div className="flex h-[80vh] items-center justify-center text-slate-500 font-medium">Memuat detail tiket...</div>
    </DashboardLayout>
  );

  if (!ticket) return null;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-6xl mx-auto">
        
        {/* HEADER */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.push('/tickets')} className="rounded-full shadow-sm hover:bg-slate-100">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-800">TKT-{ticket.ticket_number}</h1>
                <Badge variant="outline" className="capitalize bg-white shadow-sm">{ticket.type.replace('_', ' ')}</Badge>
              </div>
              <p className="text-slate-500 text-sm mt-1">Dibuka pada {new Date(ticket.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-sm font-medium text-slate-500 pl-3">Update Status:</span>
            <Select value={ticket.status} onValueChange={handleStatusChange} disabled={isUpdating}>
              <SelectTrigger className="w-44 border-none bg-slate-50 font-medium capitalize hover:bg-slate-100 transition-colors">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open (Menunggu Agen)</SelectItem>
                <SelectItem value="in_progress">In Progress (Sedang Dikerjakan)</SelectItem>
                <SelectItem value="resolved">Resolved (Sudah Selesai)</SelectItem>
                <SelectItem value="closed">Closed (Ditutup)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* KOLOM KIRI: Masalah & Diskusi (Lebar 2/3) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Kartu Deskripsi Utama */}
            <Card className="border-none shadow-sm overflow-hidden">
              <div className="bg-indigo-600 h-2 w-full"></div>
              <CardHeader className="bg-white border-b border-slate-100 pb-5">
                <CardTitle className="text-xl text-slate-800 leading-snug">{ticket.title}</CardTitle>
              </CardHeader>
              <CardContent className="p-6 bg-slate-50/50">
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed text-sm md:text-base">
                  {ticket.description || "Tidak ada detail tambahan yang disertakan pada tiket ini."}
                </p>
              </CardContent>
            </Card>

            {/* Area Diskusi / Work Log */}
            <Card className="border-none shadow-sm flex flex-col">
              <CardHeader className="bg-white border-b border-slate-100 py-4 flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center text-slate-800"><MessageSquare className="w-4 h-4 mr-2 text-indigo-500"/> Work Log & Diskusi</CardTitle>
                <span className="text-xs font-medium text-slate-400">{comments.length} Catatan</span>
              </CardHeader>
              
              {/* List Komentar */}
              <CardContent className="p-6 flex-1 max-h-[500px] overflow-y-auto space-y-6 bg-slate-50/30">
                {comments.length === 0 ? (
                  <div className="text-center py-10">
                    <MessageSquare className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-500 font-medium">Belum ada catatan.</p>
                    <p className="text-sm text-slate-400">Jadilah yang pertama menulis log resolusi.</p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="flex gap-4">
                      {/* Avatar Dummy */}
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shrink-0">
                        {comment.author_name ? comment.author_name.substring(0, 2).toUpperCase() : "AD"}
                      </div>
                      <div className="flex-1 bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm">
                        <div className="flex justify-between items-baseline mb-2">
                          <span className="font-semibold text-sm text-slate-800">{comment.author_name || "Admin Support"}</span>
                          <span className="text-xs text-slate-400">{new Date(comment.created_at).toLocaleString('id-ID', { hour: '2-digit', minute:'2-digit', day: 'numeric', month:'short' })}</span>
                        </div>
                        <p className="text-slate-600 text-sm whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>

              {/* Form Input Komentar */}
              <CardFooter className="p-4 bg-white border-t border-slate-100 gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold shrink-0">
                  FS
                </div>
                <div className="flex-1 relative">
                  <Textarea 
                    placeholder="Ketik catatan resolusi, update progres, atau tanyakan detail ke user..." 
                    className="min-h-[60px] resize-none pr-12 focus-visible:ring-indigo-500 bg-slate-50"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendComment();
                      }
                    }}
                  />
                  <Button 
                    size="icon" 
                    className="absolute bottom-2 right-2 rounded-full h-8 w-8 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                    onClick={handleSendComment}
                    disabled={isSending || !newComment.trim()}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardFooter>
            </Card>

          </div>

          {/* KOLOM KANAN: Meta Info */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader className="bg-white border-b border-slate-100 py-4">
                <CardTitle className="text-base flex items-center"><Activity className="w-4 h-4 mr-2 text-indigo-500"/> Meta Informasi</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="flex flex-col divide-y divide-slate-100">
                  <div className="p-4 flex justify-between items-center bg-slate-50/50">
                    <span className="text-sm font-medium text-slate-500">Status Saat Ini</span>
                    <Badge className={`capitalize shadow-sm ${ticket.status === 'open' ? 'bg-amber-500' : ticket.status === 'in_progress' ? 'bg-blue-500' : ticket.status === 'resolved' ? 'bg-emerald-500 text-white' : 'bg-slate-700'}`}>
                      {ticket.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="p-4 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-500">Prioritas</span>
                    <Badge variant="outline" className={`capitalize font-bold border ${ticket.priority === "urgent" ? "text-rose-600 border-rose-200 bg-rose-50" : ticket.priority === "high" ? "text-amber-600 border-amber-200 bg-amber-50" : "text-slate-600 border-slate-200"}`}>
                      {ticket.priority}
                    </Badge>
                  </div>
                  <div className="p-4 flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-500">Kategori IT</span>
                    <span className="text-sm font-semibold text-slate-800">{ticket.category}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm bg-indigo-50 border border-indigo-100">
              <CardContent className="p-5 flex gap-4 items-start">
                <Clock className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-indigo-900 mb-1">Target Penyelesaian (SLA)</p>
                  <p className="text-xs text-indigo-700/80 leading-relaxed">
                    Berdasarkan kebijakan <span className="font-semibold text-indigo-800 uppercase">{ticket.priority} PRIORITY</span>, insiden ini diharapkan selesai maksimal dalam rentang waktu standar operasional perusahaan.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}