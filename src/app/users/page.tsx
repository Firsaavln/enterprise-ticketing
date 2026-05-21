"use client";


import { createAdminUser } from "@/app/actions/user"; // <-- Tambahkan ini di deretan import atas
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, Plus, Users, ShieldCheck, 
  MoreVertical, Edit2, Trash2, Shield, User as UserIcon, AlertTriangle
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  created_at: string;
};

export default function UserManagementPage() {
  const router = useRouter();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState({ full_name: "", email: "", password: "", role: "user" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Verifikasi Akses Admin & Fetch Data
  const checkAccessAndFetchUsers = async () => {
    setIsLoading(true);
    
    // Cek Sesi
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    // Cek Role Admin
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    if (!profile || profile.role !== "admin") {
      toast.error("Akses Ditolak", { description: "Halaman ini khusus Administrator." });
      router.push("/");
      return;
    }

    // Ambil Daftar Pengguna
    let query = supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (roleFilter !== "all") query = query.eq('role', roleFilter);
    
    const { data, error } = await query;
    if (error) toast.error("Gagal memuat pengguna: " + error.message);
    else setUsers(data || []);
    
    setIsLoading(false);
  };

  useEffect(() => {
    checkAccessAndFetchUsers();
  }, [roleFilter]);

  // 2. Fungsi Buat User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await createAdminUser(formData);
    
    const tempId = crypto.randomUUID(); 
    const { error } = await supabase.from('profiles').insert([{
      id: tempId,
      full_name: formData.full_name,
      email: formData.email, 
      role: formData.role
    }]);

    if (result.success) {
        toast.success("Pengguna resmi dibuat!", { description: "Akun sudah bisa digunakan untuk login." });
        setIsCreateOpen(false);
        setFormData({ full_name: "", email: "", password: "", role: "user" });
        checkAccessAndFetchUsers(); // Refresh tabel
      } else {
        toast.error("Gagal menambahkan pengguna", { description: result.message });
      }
      
      setIsSubmitting(false);
    };

  // 3. Fungsi Edit User
  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setIsSubmitting(true);

    const { error } = await supabase.from('profiles')
      .update({ full_name: formData.full_name, role: formData.role })
      .eq('id', selectedUser.id);

    if (!error) {
      toast.success("Data berhasil diperbarui!");
      setIsEditOpen(false);
      checkAccessAndFetchUsers();
    } else {
      toast.error("Gagal edit data", { description: error.message });
    }
    setIsSubmitting(false);
  };

  // 4. Fungsi Hapus User
  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    setIsSubmitting(true);
    
    const { error } = await supabase.from('profiles').delete().eq('id', selectedUser.id);
    
    if (!error) {
      toast.success("Pengguna dihapus permanen.");
      setIsDeleteOpen(false);
      checkAccessAndFetchUsers();
    } else {
      toast.error("Gagal menghapus", { description: error.message });
    }
    setIsSubmitting(false);
  };

  const openEditModal = (user: UserProfile) => {
    setSelectedUser(user);
    setFormData({ full_name: user.full_name, email: user.email || "", password: "", role: user.role });
    setIsEditOpen(true);
  };

  const openDeleteModal = (user: UserProfile) => {
    setSelectedUser(user);
    setIsDeleteOpen(true);
  };

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-7xl mx-auto w-full animate-in fade-in duration-700 pb-10">
        
        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm font-semibold tracking-wider uppercase">Access Control</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">User Management</h1>
            <p className="text-slate-500 text-base max-w-xl leading-relaxed">
              Kelola otorisasi akun, peran agen operasional, dan akses pengguna ke dalam sistem OpsDesk.
            </p>
          </div>
          
          <Button onClick={() => setIsCreateOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white w-full md:w-auto h-12 px-6 rounded-full shadow-lg shadow-indigo-600/20 transition-all active:scale-95">
            <Plus className="w-5 h-5 mr-2" /> Tambah Pengguna
          </Button>
        </div>

        {/* MAIN DATA CARD */}
        <Card className="border border-slate-200 dark:border-slate-800 shadow-sm rounded-[24px] overflow-hidden bg-white dark:bg-slate-950">
          <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/50 dark:bg-slate-950/50 backdrop-blur-sm">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input placeholder="Cari nama atau email pengguna..." className="pl-12 bg-slate-50/80 dark:bg-slate-900 border-transparent focus-visible:ring-indigo-500 h-12 rounded-full w-full shadow-sm" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-full sm:w-48 h-12 bg-slate-50 dark:bg-slate-900 border-transparent rounded-full font-medium text-slate-700 dark:text-slate-300 shadow-sm">
                  <SelectValue placeholder="Semua Role" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-100 dark:border-slate-800 shadow-xl">
                  <SelectItem value="all">Semua Role</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="agent">IT Agent</SelectItem>
                  <SelectItem value="user">Requester / User</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <CardContent className="p-0 overflow-x-auto">
            {isLoading ? (
              <div className="flex justify-center items-center py-20 text-slate-400">Memuat data pengguna...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center px-4">
                <div className="w-20 h-20 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-slate-100 dark:border-slate-800">
                  <Users className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Tidak ada pengguna</h3>
                <p className="text-slate-500 mt-2 max-w-sm">Data tidak ditemukan untuk pencarian atau filter saat ini.</p>
              </div>
            ) : (
              <Table className="min-w-[800px]">
                <TableHeader>
                  <TableRow className="border-slate-100 dark:border-slate-800">
                    <TableHead className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Pengguna</TableHead>
                    <TableHead className="py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Akses (Role)</TableHead>
                    <TableHead className="py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Tanggal Bergabung</TableHead>
                    <TableHead className="py-5 text-xs font-bold text-slate-500 uppercase tracking-widest text-right pr-8">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-900/50 transition-colors border-slate-100 dark:border-slate-800">
                      <TableCell className="px-6 py-4 align-middle">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-blue-100 dark:from-indigo-900 dark:to-blue-900 flex items-center justify-center font-bold text-indigo-700 dark:text-indigo-300 shrink-0 border border-white dark:border-slate-800 shadow-sm">
                            {user.full_name?.substring(0, 2).toUpperCase() || "US"}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-sm">{user.full_name || "Unknown User"}</p>
                            <p className="text-xs font-medium text-slate-500 mt-0.5">{user.email || "No email registered"}</p>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="py-4 align-middle">
                        <Badge variant="outline" className={`capitalize font-bold border px-3 py-1 text-xs flex w-fit items-center gap-1.5 ${
                          user.role === "admin" ? "bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800" : 
                          user.role === "agent" ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800" : 
                          "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                        }`}>
                          {user.role === "admin" ? <Shield className="w-3 h-3"/> : user.role === "agent" ? <ShieldCheck className="w-3 h-3"/> : <UserIcon className="w-3 h-3"/>}
                          {user.role}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="py-4 align-middle">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                          {new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </TableCell>
                      
                      <TableCell className="py-4 text-right pr-6 align-middle">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900 dark:hover:text-white">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40 rounded-xl">
                            <DropdownMenuItem onClick={() => openEditModal(user)} className="cursor-pointer font-medium text-slate-700 dark:text-slate-300">
                              <Edit2 className="w-4 h-4 mr-2" /> Edit Profil
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openDeleteModal(user)} className="cursor-pointer font-medium text-rose-600 focus:text-rose-700 focus:bg-rose-50 dark:focus:bg-rose-950/50">
                              <Trash2 className="w-4 h-4 mr-2" /> Hapus Akses
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* MODAL CREATE / EDIT */}
      <Dialog open={isCreateOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) { setIsCreateOpen(false); setIsEditOpen(false); }
      }}>
        <DialogContent className="sm:max-w-[500px] rounded-[24px] border-none shadow-2xl p-0 overflow-hidden">
          <div className="p-8 bg-white dark:bg-slate-950">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-bold text-slate-900 dark:text-white">
                {isEditOpen ? "Edit Pengguna" : "Tambah Pengguna Baru"}
              </DialogTitle>
              <DialogDescription className="text-base text-slate-500">
                {isEditOpen ? "Perbarui informasi profil atau wewenang (role) pengguna ini." : "Berikan akses ke sistem dengan mengisi data di bawah ini."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={isEditOpen ? handleEditUser : handleCreateUser} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Nama Lengkap</label>
                <Input value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 h-12 rounded-xl" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Perusahaan</label>
                <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} disabled={isEditOpen} className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 h-12 rounded-xl disabled:opacity-50" required />
              </div>
              
              {!isEditOpen && (
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Kata Sandi Sementara</label>
                  <Input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 h-12 rounded-xl" required={!isEditOpen} />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Otorisasi Sistem (Role)</label>
                <Select value={formData.role} onValueChange={(val) => setFormData({...formData, role: val})}>
                  <SelectTrigger className="bg-slate-50 dark:bg-slate-900 h-12 rounded-xl border-slate-200 dark:border-slate-800">
                    <SelectValue placeholder="Pilih Akses" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="admin">Administrator (Akses Penuh)</SelectItem>
                    <SelectItem value="agent">IT Agent (Menyelesaikan Tiket)</SelectItem>
                    <SelectItem value="user">Requester (Hanya Buat Tiket)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => { setIsCreateOpen(false); setIsEditOpen(false); }} className="rounded-xl h-11">Batal</Button>
                <Button type="submit" disabled={isSubmitting} className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-11 px-6">
                  {isSubmitting ? "Memproses..." : isEditOpen ? "Simpan Perubahan" : "Buat Akun"}
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* MODAL DELETE */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="sm:max-w-[420px] rounded-[24px] border-none shadow-2xl p-0 overflow-hidden">
          <div className="p-8 bg-white dark:bg-slate-950 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mb-5">
              <AlertTriangle className="w-8 h-8 text-rose-600 dark:text-rose-500" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white mb-2">Cabut Akses Pengguna?</DialogTitle>
            <DialogDescription className="text-sm text-slate-500 mb-6 leading-relaxed">
              Anda yakin ingin menghapus <b>{selectedUser?.full_name}</b> dari sistem OpsDesk? Tindakan ini tidak dapat dibatalkan.
            </DialogDescription>
            <div className="flex w-full gap-3">
              <Button variant="outline" onClick={() => setIsDeleteOpen(false)} className="w-full rounded-xl h-12">Batal</Button>
              <Button onClick={handleDeleteUser} disabled={isSubmitting} className="w-full bg-rose-600 hover:bg-rose-700 text-white rounded-xl h-12">
                {isSubmitting ? "Menghapus..." : "Ya, Hapus"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}