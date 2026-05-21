"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, Clock, Activity, MessageSquare, Send, Calendar, 
  FolderGit2, AlertTriangle, ShieldCheck, UserCircle2
} from "lucide-react";

type TicketType = {
  id: string; ticket_number: number; title: string; description: string;
  type: string; priority: string; status: string; category: string; created_at: string;
};

type CommentType = {
  id: string; content: string; created_at: string; author_name?: string; 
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

  const fetchTicketData = async () => {
    setIsLoading(true);
    const { data: ticketData, error: ticketError } = await supabase.from('tickets').select('*').eq('id', ticketId).single();
    if (ticketError) {
      toast.error("Gagal memuat detail tiket!");
      router.push('/tickets'); return;
    }
    setTicket(ticketData);

    const { data: commentsData } = await supabase.from('ticket_comments').select('*').eq('ticket_id', ticketId).order('created_at', { ascending: true });
    if (commentsData) setComments(commentsData);
    setIsLoading(false);
  };

  useEffect(() => {
    if (ticketId) fetchTicketData();
    const channel = supabase.channel(`room_${ticketId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'tickets', filter: `id=eq.${ticketId}` }, (payload) => {
        setTicket(payload.new as TicketType);
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ticket_comments', filter: `ticket_id=eq.${ticketId}` }, (payload) => {
        setComments(current => [...current, payload.new as CommentType]);
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [ticketId]);

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    const { error } = await supabase.from('tickets').update({ status: newStatus }).eq('id', ticketId);
    if (error) toast.error("Gagal mengubah status!");
    else toast.success(`Status tiket diubah menjadi ${newStatus.replace('_', ' ')}`);
    setIsUpdating(false);
  };

  const handleSendComment = async () => {
    if (!newComment.trim()) return;
    setIsSending(true);
    const { data: { user } } = await supabase.auth.getUser();
    const authorName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User";

    const { error } = await supabase.from('ticket_comments').insert([{ 
      ticket_id: ticketId, content: newComment, user_id: user?.id, author_name: authorName 
    }]);

    if (!error) setNewComment("");
    else toast.error("Gagal mengirim pesan!");
    setIsSending(false);
  };

  if (isLoading) return (
    <DashboardLayout>
      <div className="flex h-[80vh] items-center justify-center flex-col animate-pulse">
        <Activity className="w-12 h-12 text-indigo-300 mb-4 animate-spin" />
        <p className="text-slate-500 font-medium">Memuat data tiket...</p>
      </div>
    </DashboardLayout>
  );

  if (!ticket) return null;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full animate-in slide-in-from-bottom-4 duration-500">
        
        {/* TOP NAVIGATION & ACTIONS */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.push('/tickets')} className="rounded-full shadow-sm hover:bg-slate-100 h-10 w-10 shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 tracking-tight">TKT-{ticket.ticket_number}</h1>
                <Badge variant="secondary" className="capitalize bg-slate-100 text-slate-600 hover:bg-slate-200">
                  {ticket.type.replace('_', ' ')}
                </Badge>
              </div>
              <p className="text-slate-500 text-sm mt-0.5 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                {new Date(ticket.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}
              </p>
            </div>
          </div>

          <div className="flex w-full md:w-auto items-center gap-3 bg-slate-50 p-1.5 rounded-xl border border-slate-200">
            <span className="text-sm font-semibold text-slate-500 pl-3 hidden sm:block">Status:</span>
            <Select value={ticket.status} onValueChange={handleStatusChange} disabled={isUpdating}>
              <SelectTrigger className={`w-full sm:w-48 border-none font-bold capitalize transition-all ${
                ticket.status === 'open' ? 'bg-amber-100 text-amber-800' : 
                ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : 
                'bg-emerald-100 text-emerald-800'
              }`}>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open" className="font-medium text-amber-700">Open (Menunggu)</SelectItem>
                <SelectItem value="in_progress" className="font-medium text-blue-700">In Progress (Dikerjakan)</SelectItem>
                <SelectItem value="resolved" className="font-medium text-emerald-700">Resolved (Selesai)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* CONTENT GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          
          {/* LEFT COL: Description & Timeline (Span 2) */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* Description Card */}
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <div className="bg-indigo-600 h-1.5 w-full"></div>
              <CardHeader className="bg-white border-b border-slate-100 p-6">
                <CardTitle className="text-xl md:text-2xl text-slate-800 leading-snug">{ticket.title}</CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 bg-slate-50/50">
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed text-base">
                  {ticket.description || <span className="italic text-slate-400">Tidak ada detail tambahan pada tiket ini.</span>}
                </p>
              </CardContent>
            </Card>

            {/* Timeline / Comments Card */}
            <Card className="border-none shadow-sm rounded-2xl flex flex-col overflow-hidden">
              <CardHeader className="bg-white border-b border-slate-100 p-5 flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center text-slate-800 font-bold">
                  <MessageSquare className="w-5 h-5 mr-2 text-indigo-500"/> Work Log & Diskusi
                </CardTitle>
                <Badge variant="secondary" className="bg-slate-100 text-slate-600">{comments.length} Log</Badge>
              </CardHeader>
              
              <CardContent className="p-6 flex-1 max-h-[500px] overflow-y-auto bg-slate-50/80">
                {comments.length === 0 ? (
                  <div className="text-center py-12 flex flex-col items-center">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                      <MessageSquare className="w-8 h-8 text-slate-300" />
                    </div>
                    <p className="text-slate-600 font-semibold text-lg">Belum ada catatan.</p>
                    <p className="text-sm text-slate-400 mt-1">Jadilah yang pertama menulis log resolusi atau pertanyaan.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold shrink-0 border-2 border-white shadow-sm mt-1">
                          {comment.author_name ? comment.author_name.substring(0, 2).toUpperCase() : "AD"}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1.5 pl-1">
                            <span className="font-bold text-sm text-slate-700">{comment.author_name || "Agent"}</span>
                            <span className="text-xs font-medium text-slate-400">• {new Date(comment.created_at).toLocaleString('id-ID', { hour: '2-digit', minute:'2-digit', day: 'numeric', month:'short' })}</span>
                          </div>
                          <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-sm shadow-sm inline-block max-w-[95%]">
                            <p className="text-slate-700 text-sm md:text-base whitespace-pre-wrap leading-relaxed">{comment.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>

              <CardFooter className="p-4 md:p-5 bg-white border-t border-slate-100 gap-3">
                <div className="flex-1 relative group">
                  <Textarea 
                    placeholder="Ketik catatan penyelesaian atau tanyakan detail..." 
                    className="min-h-[50px] resize-none pr-14 focus-visible:ring-indigo-500 bg-slate-50 border-slate-200 rounded-xl pt-3 pb-3"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault(); handleSendComment();
                      }
                    }}
                  />
                  <Button 
                    size="icon" 
                    className="absolute bottom-2.5 right-2.5 rounded-lg h-9 w-9 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-sm"
                    onClick={handleSendComment}
                    disabled={isSending || !newComment.trim()}
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </div>

          {/* RIGHT COL: Meta Info (Span 1) */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-white border-b border-slate-100 p-5">
                <CardTitle className="text-base flex items-center text-slate-800"><Activity className="w-5 h-5 mr-2 text-indigo-500"/> Informasi Tiket</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="flex flex-col divide-y divide-slate-100">
                  <div className="p-5 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors">
                    <div className="flex items-center text-slate-500">
                      <FolderGit2 className="w-4 h-4 mr-2" />
                      <span className="text-sm font-semibold">Kategori</span>
                    </div>
                    <span className="text-sm font-bold text-slate-800">{ticket.category}</span>
                  </div>
                  
                  <div className="p-5 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors">
                    <div className="flex items-center text-slate-500">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      <span className="text-sm font-semibold">Tingkat Prioritas</span>
                    </div>
                    <Badge variant="outline" className={`capitalize font-bold border px-3 py-1 ${
                      ticket.priority === "urgent" ? "text-rose-700 border-rose-200 bg-rose-50" : 
                      ticket.priority === "high" ? "text-amber-700 border-amber-200 bg-amber-50" : 
                      "text-slate-700 border-slate-200 bg-slate-50"
                    }`}>
                      {ticket.priority}
                    </Badge>
                  </div>

                  <div className="p-5 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors">
                    <div className="flex items-center text-slate-500">
                      <UserCircle2 className="w-4 h-4 mr-2" />
                      <span className="text-sm font-semibold">Pembuat Tiket</span>
                    </div>
                    <span className="text-sm font-bold text-slate-800 truncate max-w-[120px]">Sistem ITIL</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100/50">
              <CardContent className="p-6 flex flex-col gap-3">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-6 h-6 text-indigo-600" />
                  <h3 className="font-bold text-indigo-900">SLA Policy</h3>
                </div>
                <p className="text-sm text-indigo-700/90 leading-relaxed">
                  Berdasarkan matriks prioritas <span className="font-bold bg-indigo-100 px-1.5 py-0.5 rounded uppercase">{ticket.priority}</span>, tiket ini harus direspon dalam 15 menit dan diselesaikan dalam rentang waktu SLA standar operasional.
                </p>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}