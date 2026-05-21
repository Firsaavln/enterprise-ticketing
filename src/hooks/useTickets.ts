import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { TicketType } from "@/types";
import { toast } from "sonner";

export function useTickets(filterStatus: string = "all") {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      setIsLoading(true);
      let query = supabase.from('tickets').select('*').order('created_at', { ascending: false });
      
      if (filterStatus !== "all") {
        query = query.eq('status', filterStatus);
      }
      
      const { data, error } = await query;
      
      if (error) {
        toast.error("Gagal mengambil data tiket.");
      } else {
        setTickets(data || []);
      }
      setIsLoading(false);
    };

    fetchTickets();

    // Mengaktifkan Realtime Subscription
    const subscription = supabase.channel('public:tickets')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => {
        fetchTickets(); // Refresh data secara otomatis saat ada perubahan di database
      }).subscribe();

    return () => { 
      supabase.removeChannel(subscription); 
    };
  }, [filterStatus]);

  // Fungsi untuk membuat tiket baru
  const createTicket = async (newTicket: Partial<TicketType>) => {
    const { data: { user } } = await supabase.auth.getUser();
    
    const { error } = await supabase.from('tickets').insert([{ 
      ...newTicket,
      created_by: user?.id 
    }]);

    if (error) {
      toast.error("Gagal membuat tiket.");
      return false;
    }
    
    toast.success("Tiket baru berhasil diterbitkan!");
    return true; // Mengembalikan true jika sukses agar form di UI bisa di-reset
  };

  return { tickets, isLoading, createTicket };
}