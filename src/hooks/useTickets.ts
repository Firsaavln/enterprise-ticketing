import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { TicketType } from "@/types";
import { toast } from "sonner";

export function useTickets(filterStatus: string = "all") {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchTicketsAndRole = async () => {
      setIsLoading(true);
      
      // 1. Ambil ID Pengguna yang sedang aktif
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setIsLoading(false);
        return;
      }

      // 2. Ambil Role Pengguna dari tabel profiles
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      const role = profile?.role || "user";
      setUserRole(role);

      // 3. Bangun Query berdasarkan Role
      let query = supabase.from("tickets").select("*").order("created_at", { ascending: false });
      
      // LOGIKA RBAC: Jika user biasa, batasi hanya tiket miliknya sendiri
      if (role === "user") {
        query = query.eq("created_by", user.id);
      }

      // Tambahkan filter status jika dipilih selain 'all'
      if (filterStatus !== "all") {
        query = query.eq("status", filterStatus);
      }
      
      const { data: ticketsData, error: ticketsError } = await query;
      
      if (ticketsError) {
        toast.error("Gagal mengambil data tiket.");
      } else {
        setTickets(ticketsData || []);
      }
      setIsLoading(false);
    };

    fetchTicketsAndRole();

    // Mengaktifkan Realtime Subscription
    const subscription = supabase.channel("public:tickets")
      .on("postgres_changes", { event: "*", schema: "public", table: "tickets" }, () => {
        fetchTicketsAndRole(); 
      }).subscribe();

    return () => { 
      supabase.removeChannel(subscription); 
    };
  }, [filterStatus]);

  // Fungsi untuk membuat tiket baru
  const createTicket = async (newTicket: Partial<TicketType>) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.from("tickets").insert([{ 
      ...newTicket,
      created_by: user?.id 
    }]);

    if (error) {
      toast.error("Gagal membuat tiket.");
      return false;
    }
    
    toast.success("Tiket baru berhasil diterbitkan!");
    return true;
  };

  return { tickets, isLoading, createTicket, userRole };
}