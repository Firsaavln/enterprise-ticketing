"use server";

import { createClient } from "@supabase/supabase-js";

// Mengambil variabel dari .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Inisialisasi Supabase dengan Hak Akses Dewa (Bypass RLS)
const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export async function createAdminUser(formData: any) {
  try {
    // 1. Buat User Resmi di Sistem Autentikasi Supabase
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email: formData.email,
      password: formData.password,
      email_confirm: true, // Langsung aktif tanpa perlu klik link email
      user_metadata: {
        full_name: formData.full_name,
      },
    });

    if (error) throw error;

    // 2. Perbarui Role-nya! (Karena trigger SQL kita sebelumnya membuat default-nya 'user')
    if (data.user) {
      await supabaseAdmin
        .from("profiles")
        .update({ role: formData.role })
        .eq("id", data.user.id);
    }

    return { success: true };
  } catch (error: any) {
    return { success: false, message: error.message };
  }
}