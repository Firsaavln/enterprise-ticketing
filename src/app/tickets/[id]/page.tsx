"use client";

import React, { useEffect, useState, useRef } from "react";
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
  FolderGit2, AlertTriangle, ShieldCheck, UserCircle2, Headset,
  CheckCircle2, PlayCircle, Info, Paperclip, X, Image as ImageIcon
} from "lucide-react";

type TicketType = {
  id: string; ticket_number: number; title: string; description: string;
  type: string; priority: string; status: string; category: string; created_at: string;
  assigned_to?: string | null;
  created_by?: string | null;
  screenshot_url?: string | null; // Tambahan field screenshot
};

type CommentType = {
  id: string; content: string; created_at: string; author_name?: string; 
  attachment_url?: string | null; // Tambahan field attachment
};

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [userRole, setUserRole] = useState<string>("user");
  const [ticket, setTicket] = useState<TicketType | null>(null);
  const [agentName, setAgentName] = useState<string>("Belum Ditugaskan");
  const [creatorName, setCreatorName] = useState<string>("Memuat..."); // State Pembuat Tiket
  const [comments, setComments] = useState<CommentType[]>([]);
  
  // State Form Komentar
  const [newComment, setNewComment] = useState("");
  const [commentFile, setCommentFile] = useState<File | null>(null);
  
  // State Loading
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const fetchTicketData = async () => {
    setIsLoading(true);
    
    // 1. Ambil Role User
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (profile) setUserRole(profile.role);
    }

    // 2. Ambil Data Tiket
    const { data: ticketData, error: ticketError } = await supabase.from('tickets').select('*').eq('id', ticketId).single();
    if (ticketError) {
      toast.error("Gagal memuat detail tiket!");
      router.push('/tickets'); return;
    }
    setTicket(ticketData);

    // 3. Ambil Nama Agen (Jika ada)
    if (ticketData.assigned_to) {
      const { data: agentData } = await supabase.from("profiles").select("full_name").eq("id", ticketData.assigned_to).single();
      if (agentData) setAgentName(agentData.full_name);
    } else {
      setAgentName("Belum Ditugaskan");
    }

    // 4. Ambil Nama Pembuat Tiket
    if (ticketData.created_by) {
      const { data: creatorData } = await supabase.from("profiles").select("full_name").eq("id", ticketData.created_by).single();
      if (creatorData) setCreatorName(creatorData.full_name);
      else setCreatorName("Sistem ITIL");
    }

    // 5. Ambil Komentar & Log Progres
    const { data: commentsData } = await supabase.from('ticket_comments').select('*').eq('ticket_id', ticketId).order('created_at', { ascending: true });
    if (commentsData) setComments(commentsData);
    
    setIsLoading(false);
  };

  useEffect(() => {
    if (ticketId) fetchTicketData();
    const channel = supabase.channel(`room_${ticketId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'tickets', filter: `id=eq.${ticketId}` }, (payload) => {
        setTicket(payload.new as TicketType);
        fetchTicketData(); // Sinkron ulang agen & status
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ticket_comments', filter: `ticket_id=eq.${ticketId}` }, (payload) => {
        setComments(current => [...current, payload.new as CommentType]);
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [ticketId]);

  const handleStatusChange = async (newStatus: string) => {
    setIsUpdating(true);
    const { data: { user } } = await supabase.auth.getUser();
    let updates: any = { status: newStatus };

    if (newStatus === "in_progress" && ticket?.status === "open") updates.assigned_to = user?.id;

    const { error } = await supabase.from('tickets').update(updates).eq('id', ticketId);
    if (error) toast.error("Gagal mengubah status!");
    else {
      toast.success(`Status tiket berhasil diperbarui`);
      fetchTicketData();
    }
    setIsUpdating(false);
  };

  // Validasi File 2MB untuk Komentar
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 2 * 1024 * 1024) {
        toast.error("Ukuran terlalu besar!", { description: "Maksimal lampiran gambar adalah 2MB." });
        if (fileInputRef.current) fileInputRef.current.value = "";
        setCommentFile(null);
      } else {
        setCommentFile(selectedFile);
      }
    }
  };

  // Fungsi Kirim Komentar + Gambar
  const handleSendComment = async () => {
    if (!newComment.trim() && !commentFile) return; // Jangan kirim jika kosong total
    setIsSending(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const authorName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || "User";
      let attachmentUrl = null;

      // 1. Upload Gambar Jika Ada
      if (commentFile) {
        const fileExt = commentFile.name.split('.').pop();
        const fileName = `comment-${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `tickets/${fileName}`;

        const { error: uploadError } = await supabase.storage.from('attachments').upload(filePath, commentFile);
        if (uploadError) throw new Error("Gagal mengunggah gambar lampiran.");
        
        const { data: publicUrlData } = supabase.storage.from('attachments').getPublicUrl(filePath);
        attachmentUrl = publicUrlData.publicUrl;
      }

      // 2. Insert Komentar ke Database
      const finalContent = newComment.trim() || "Mengirim lampiran gambar 📷";
      
      const { error } = await supabase.from('ticket_comments').insert([{ 
        ticket_id: ticketId, 
        content: finalContent, 
        user_id: user?.id, 
        author_name: authorName,
        attachment_url: attachmentUrl
      }]);

      if (error) throw error;

      // Bersihkan Form
      setNewComment("");
      setCommentFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

    } catch (error: any) {
      toast.error("Gagal mengirim", { description: error.message });
    } finally {
      setIsSending(false);
    }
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
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-slate-950 p-4 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => router.push('/tickets')} className="rounded-full shadow-sm hover:bg-slate-100 dark:hover:bg-slate-900 h-10 w-10 shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">TKT-{ticket.ticket_number}</h1>
                <Badge variant="secondary" className="capitalize bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-200">
                  {ticket.type.replace('_', ' ')}
                </Badge>
              </div>
              <p className="text-slate-500 text-sm mt-0.5 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1.5" />
                {new Date(ticket.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}
              </p>
            </div>
          </div>

          {/* LOGIKA ONE-WAY STATUS & RBAC */}
          {userRole !== "user" ? (
            <div className="flex w-full md:w-auto items-center gap-3 bg-slate-50 dark:bg-slate-900 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-500 pl-3 hidden sm:block">Status:</span>
              <Select value={ticket.status} onValueChange={handleStatusChange} disabled={isUpdating || ticket.status === 'resolved'}>
                <SelectTrigger className={`w-full sm:w-48 border-none font-bold capitalize transition-all ${
                  ticket.status === 'open' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-500' : 
                  ticket.status === 'in_progress' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-500' : 
                  'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-500 opacity-70'
                }`}>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {ticket.status === 'open' && (
                    <>
                      <SelectItem value="open" className="font-medium text-amber-700">Open (Menunggu)</SelectItem>
                      <SelectItem value="in_progress" className="font-medium text-blue-700">Ambil Tiket (In Progress)</SelectItem>
                    </>
                  )}
                  {ticket.status === 'in_progress' && (
                    <>
                      <SelectItem value="in_progress" className="font-medium text-blue-700">In Progress (Dikerjakan)</SelectItem>
                      <SelectItem value="resolved" className="font-medium text-emerald-700">Selesaikan Tiket (Resolved)</SelectItem>
                    </>
                  )}
                  {ticket.status === 'resolved' && (
                    <SelectItem value="resolved" className="font-medium text-emerald-700">Resolved (Selesai)</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <Badge className={`capitalize text-sm font-bold px-4 py-2 rounded-xl border ${
              ticket.status === 'open' ? 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-500 border-amber-200 dark:border-amber-900' : 
              ticket.status === 'in_progress' ? 'bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-500 border-blue-200 dark:border-blue-900' : 
              'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-500 border-emerald-200 dark:border-emerald-900'
            }`}>
              Status: {ticket.status.replace("_", " ")}
            </Badge>
          )}
        </div>

        {/* CONTENT GRID */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          
          {/* LEFT COL: Description, Image & Timeline (Span 2) */}
          <div className="xl:col-span-2 space-y-6">
            
            {/* TICKET DETAIL CARD */}
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-slate-950 border dark:border-slate-800">
              <div className={`h-1.5 w-full ${ticket.status === 'resolved' ? 'bg-emerald-500' : ticket.status === 'in_progress' ? 'bg-blue-500' : 'bg-indigo-600'}`}></div>
              <CardHeader className="bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 p-6">
                <CardTitle className="text-xl md:text-2xl text-slate-800 dark:text-white leading-snug">{ticket.title}</CardTitle>
              </CardHeader>
              <CardContent className="p-6 md:p-8 bg-slate-50/50 dark:bg-slate-900/50">
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed text-base">
                  {ticket.description || <span className="italic text-slate-400">Tidak ada detail tambahan pada tiket ini.</span>}
                </p>

                {/* TAMPILAN SCREENSHOT UTAMA */}
                {ticket.screenshot_url && (
                  <div className="mt-8">
                    <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-3">
                      <ImageIcon className="w-4 h-4" /> Lampiran Screenshot
                    </h4>
                    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-slate-100 dark:bg-slate-900 max-w-2xl">
                      <a href={ticket.screenshot_url} target="_blank" rel="noopener noreferrer">
                        <img 
                          src={ticket.screenshot_url} 
                          alt="Screenshot Tiket" 
                          className="w-full object-contain max-h-[400px] hover:opacity-90 transition-opacity cursor-pointer"
                        />
                      </a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* WORK LOG & DISKUSI FEED */}
            <Card className="border-none shadow-sm rounded-2xl flex flex-col overflow-hidden bg-white dark:bg-slate-950 border dark:border-slate-800">
              <CardHeader className="bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 p-5 flex flex-row items-center justify-between">
                <CardTitle className="text-base flex items-center text-slate-800 dark:text-white font-bold">
                  <MessageSquare className="w-5 h-5 mr-2 text-indigo-500"/> Work Log & Audit Trail
                </CardTitle>
                <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400">{comments.length} Log</Badge>
              </CardHeader>
              
              <CardContent className="p-6 flex-1 max-h-[550px] overflow-y-auto bg-slate-50/80 dark:bg-slate-900/50 space-y-6">
                
                {/* LOG AWAL */}
                <div className="flex items-center justify-center w-full my-2">
                  <div className="flex items-center justify-between gap-4 bg-slate-100/80 dark:bg-slate-900 px-4 py-2 rounded-xl max-w-xl w-full border border-slate-200/50 dark:border-slate-800">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-xs font-semibold">
                      <Info className="w-4 h-4 text-indigo-500 shrink-0" />
                      <span>📩 Tiket resmi diterbitkan oleh {creatorName}</span>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">
                      {new Date(ticket.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>

                {comments.map((comment) => {
                  const isSystemLog = comment.author_name === "System";

                  // LOG SISTEM TERTENGAH
                  if (isSystemLog) {
                    return (
                      <div key={comment.id} className="flex items-center justify-center w-full my-3 animate-in fade-in zoom-in-95 duration-300">
                        <div className="flex items-center justify-between gap-4 bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-900/40 px-4 py-2.5 rounded-xl max-w-xl w-full shadow-sm">
                          <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 text-xs font-bold">
                            {comment.content.includes("🎉") ? <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> : <PlayCircle className="w-4 h-4 text-blue-500 shrink-0" />}
                            <span>{comment.content}</span>
                          </div>
                          <span className="text-[10px] font-bold text-indigo-400 dark:text-slate-500 whitespace-nowrap">
                            {new Date(comment.created_at).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  // CHAT BUBBLE MANUSIA
                  return (
                    <div key={comment.id} className="flex gap-4 items-start animate-in fade-in duration-300">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold shrink-0 border-2 border-white dark:border-slate-800 shadow-sm mt-1">
                        {comment.author_name ? comment.author_name.substring(0, 2).toUpperCase() : "US"}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 pl-1">
                          <span className="font-bold text-sm text-slate-700 dark:text-slate-200">{comment.author_name || "User"}</span>
                          <span className="text-xs font-medium text-slate-400">• {new Date(comment.created_at).toLocaleString('id-ID', { hour: '2-digit', minute:'2-digit', day: 'numeric', month:'short' })}</span>
                        </div>
                        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl rounded-tl-sm shadow-sm inline-block max-w-[95%]">
                          <p className="text-slate-700 dark:text-slate-300 text-sm md:text-base whitespace-pre-wrap leading-relaxed">{comment.content}</p>
                          
                          {/* JIKA ADA LAMPIRAN GAMBAR DI KOMENTAR */}
                          {comment.attachment_url && (
                            <div className="mt-3 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                              <a href={comment.attachment_url} target="_blank" rel="noopener noreferrer">
                                <img src={comment.attachment_url} alt="Lampiran" className="max-h-60 w-auto object-cover hover:opacity-90 transition-opacity" />
                              </a>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>

              {/* AREA INPUT KOMENTAR & UPLOAD GAMBAR */}
              <CardFooter className="p-4 md:p-5 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3 items-stretch">
                
                {/* PREVIEW GAMBAR SEBELUM KIRIM */}
                {commentFile && (
                  <div className="flex items-center justify-between bg-indigo-50 dark:bg-indigo-900/30 px-4 py-2 rounded-xl border border-indigo-100 dark:border-indigo-800 w-full animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 text-sm font-medium">
                      <ImageIcon className="w-4 h-4" /> 
                      <span className="truncate max-w-[200px] sm:max-w-xs">{commentFile.name}</span>
                    </div>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-indigo-400 hover:text-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-900 rounded-full" onClick={() => { setCommentFile(null); if(fileInputRef.current) fileInputRef.current.value = ""; }}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                <div className="flex items-end gap-3 w-full relative">
                  {/* TOMBOL ATTACHMENT */}
                  <input type="file" accept="image/*" hidden ref={fileInputRef} onChange={handleFileChange} disabled={ticket.status === 'resolved' || isSending} />
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="icon" 
                    className="h-[50px] w-[50px] shrink-0 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-indigo-600 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={ticket.status === 'resolved' || isSending}
                  >
                    <Paperclip className="w-5 h-5" />
                  </Button>

                  {/* KOLOM TEKS */}
                  <div className="flex-1 relative group">
                    <Textarea 
                      placeholder={ticket.status === 'resolved' ? "Tiket ditutup permanen. Diskusi terkunci." : "Ketik pesan atau balas log..."}
                      className="min-h-[50px] resize-none pr-14 focus-visible:ring-indigo-500 bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-xl pt-3 pb-3 text-slate-900 dark:text-slate-100 disabled:opacity-50 shadow-inner"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      disabled={ticket.status === 'resolved' || isSending}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendComment(); }
                      }}
                    />
                    <Button 
                      size="icon" 
                      className="absolute bottom-2.5 right-2.5 rounded-lg h-9 w-9 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-sm"
                      onClick={handleSendComment}
                      disabled={isSending || (!newComment.trim() && !commentFile) || ticket.status === 'resolved'}
                    >
                      <Send className="w-4 h-4 text-white" />
                    </Button>
                  </div>
                </div>
              </CardFooter>
            </Card>
          </div>

          {/* RIGHT COL: Meta Info (Span 1) */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-slate-950 border dark:border-slate-800">
              <CardHeader className="bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 p-5">
                <CardTitle className="text-base flex items-center text-slate-800 dark:text-white"><Activity className="w-5 h-5 mr-2 text-indigo-500"/> Informasi Operasional</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="flex flex-col divide-y divide-slate-100 dark:divide-slate-800">
                  
                  <div className="p-5 flex items-center justify-between bg-indigo-50/40 dark:bg-indigo-950/10 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition-colors">
                    <div className="flex items-center text-indigo-600 dark:text-indigo-400">
                      <Headset className="w-4 h-4 mr-2" />
                      <span className="text-sm font-semibold">IT Agent Bertugas</span>
                    </div>
                    <span className={`text-sm font-bold truncate max-w-[150px] ${ticket.assigned_to ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-400 italic'}`}>
                      {agentName}
                    </span>
                  </div>

                  <div className="p-5 flex items-center justify-between bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center text-slate-500 dark:text-slate-400">
                      <FolderGit2 className="w-4 h-4 mr-2" />
                      <span className="text-sm font-semibold">Kategori</span>
                    </div>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{ticket.category}</span>
                  </div>
                  
                  <div className="p-5 flex items-center justify-between bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center text-slate-500 dark:text-slate-400">
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      <span className="text-sm font-semibold">Prioritas</span>
                    </div>
                    <Badge variant="outline" className={`capitalize font-bold border px-3 py-1 ${
                      ticket.priority === "urgent" ? "text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30" : 
                      ticket.priority === "high" ? "text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30" : 
                      "text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                    }`}>
                      {ticket.priority}
                    </Badge>
                  </div>

                  {/* MENAMPILKAN NAMA PEMBUAT ASLI */}
                  <div className="p-5 flex items-center justify-between bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors">
                    <div className="flex items-center text-slate-500 dark:text-slate-400">
                      <UserCircle2 className="w-4 h-4 mr-2" />
                      <span className="text-sm font-semibold">Pelapor (Pembuat)</span>
                    </div>
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate max-w-[140px] text-right" title={creatorName}>
                      {creatorName}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-900/20 border border-indigo-100/50 dark:border-indigo-900/50">
              <CardContent className="p-6 flex flex-col gap-3">
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="font-bold text-indigo-900 dark:text-indigo-300">SLA Policy Active</h3>
                </div>
                <p className="text-sm text-indigo-700/90 dark:text-indigo-300/80 leading-relaxed">
                  Berdasarkan matriks prioritas <span className="font-bold bg-indigo-100 dark:bg-indigo-900/50 px-1.5 py-0.5 rounded uppercase">{ticket.priority}</span>, SLA akan terus berhitung mundur hingga tiket dinyatakan <b className="text-emerald-700 dark:text-emerald-400">Resolved</b>.
                </p>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}