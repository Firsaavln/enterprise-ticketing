"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Image as ImageIcon, X } from "lucide-react";

interface CreateTicketModalProps {
  onSuccess: () => void; // Fungsi untuk me-refresh data di halaman utama
}

export default function CreateTicketModal({ onSuccess }: CreateTicketModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ title: "", description: "", type: "incident", priority: "medium", category: "Network" });
  
  // State khusus file upload
  const [file, setFile] = useState<File | null>(null);

  // Validasi File Maksimal 2MB
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 2 * 1024 * 1024) {
        toast.error("Ukuran file terlalu besar!", { description: "Maksimal ukuran screenshot adalah 2MB." });
        e.target.value = ""; // Reset input
        setFile(null);
      } else {
        setFile(selectedFile);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      let screenshotUrl = null;

      // 1. Proses Upload Gambar (Jika ada)
      if (file) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
        const filePath = `tickets/${fileName}`;

        const { error: uploadError } = await supabase.storage.from('attachments').upload(filePath, file);
        
        if (uploadError) throw new Error("Gagal mengunggah gambar.");
        
        // Ambil URL publik gambar
        const { data: publicUrlData } = supabase.storage.from('attachments').getPublicUrl(filePath);
        screenshotUrl = publicUrlData.publicUrl;
      }

      // 2. Simpan Data Tiket ke Database
      const { error: insertError } = await supabase.from('tickets').insert([{
        ...formData,
        screenshot_url: screenshotUrl,
        created_by: user?.id
      }]);

      if (insertError) throw insertError;

      // Sukses
      toast.success("Tiket berhasil diterbitkan!");
      setIsOpen(false);
      setFormData({ title: "", description: "", type: "incident", priority: "medium", category: "Network" });
      setFile(null);
      onSuccess(); // Panggil fungsi refresh dari halaman induk

    } catch (error: any) {
      toast.error("Terjadi kesalahan", { description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-slate-900 hover:bg-slate-800 text-white w-full md:w-auto h-12 px-6 rounded-full shadow-lg transition-all active:scale-95">
          <Plus className="w-5 h-5 mr-2" /> Buat Tiket Baru
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[600px] rounded-[24px] border-none shadow-2xl p-0 overflow-hidden">
        <div className="p-8 bg-white dark:bg-slate-950">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-bold text-slate-900 dark:text-white">Formulir Tiket Baru</DialogTitle>
            <DialogDescription className="text-base text-slate-500">
              Isi detail masalah dan lampirkan screenshot (Maks 2MB) agar tim agen dapat menanganinya dengan cepat.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Subjek / Judul</label>
              <Input required placeholder="Contoh: Database ERP Timeout" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Kategori</label>
                <Select value={formData.category} onValueChange={(val) => setFormData({...formData, category: val})}>
                  <SelectTrigger className="h-11 rounded-xl bg-slate-50 dark:bg-slate-900"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="Network">Network & Internet</SelectItem>
                    <SelectItem value="Hardware">Hardware & Perangkat</SelectItem>
                    <SelectItem value="Database">Database & Server</SelectItem>
                    <SelectItem value="Software">Aplikasi & Software</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Prioritas</label>
                <Select value={formData.priority} onValueChange={(val) => setFormData({...formData, priority: val})}>
                  <SelectTrigger className="h-11 rounded-xl bg-slate-50 dark:bg-slate-900"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="low">Low (Normal)</SelectItem>
                    <SelectItem value="medium">Medium (Menengah)</SelectItem>
                    <SelectItem value="high">High (Tinggi)</SelectItem>
                    <SelectItem value="urgent">Urgent (Kritis)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* AREA UPLOAD FILE */}
            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Lampiran Screenshot (Opsional)</label>
              <div className="flex items-center gap-3">
                <div className="relative w-full">
                  <Input type="file" accept="image/*" onChange={handleFileChange} className="h-11 rounded-xl file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 cursor-pointer bg-slate-50 dark:bg-slate-900" />
                </div>
                {file && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => setFile(null)} className="h-11 w-11 shrink-0 text-rose-500 hover:bg-rose-50 rounded-xl">
                    <X className="w-5 h-5" />
                  </Button>
                )}
              </div>
              <p className="text-xs text-slate-400 flex items-center mt-1"><ImageIcon className="w-3.5 h-3.5 mr-1" /> Format: JPG, PNG. Maksimal: 2MB.</p>
            </div>
            
            <Button type="submit" disabled={isSubmitting} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12 rounded-xl text-base font-medium mt-4">
              {isSubmitting ? "Mengunggah & Menyimpan..." : "Kirim Tiket"}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}