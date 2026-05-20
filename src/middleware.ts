import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // 1. Buat response kosong yang nanti akan dimodifikasi oleh Supabase
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  // 2. Inisialisasi Supabase Server Client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({
            request: { headers: request.headers },
          })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({
            request: { headers: request.headers },
          })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  // 3. Cek apakah ada sesi user yang valid saat ini
  const { data: { user } } = await supabase.auth.getUser()

  const currentPath = request.nextUrl.pathname
  const isAuthRoute = currentPath.startsWith('/login')

  // LOGIKA PROTEKSI:
  
  // Jika user BELUM login dan mencoba mengakses halaman selain /login
  if (!user && !isAuthRoute) {
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  // Jika user SUDAH login tapi malah mengakses halaman /login
  if (user && isAuthRoute) {
    const dashboardUrl = new URL('/', request.url)
    return NextResponse.redirect(dashboardUrl)
  }

  return response
}

// 4. Tentukan rute mana saja yang akan diawasi oleh Middleware ini
export const config = {
  matcher: [
    /*
     * Middleware akan berjalan di SEMUA rute KECUALI:
     * - _next/static (file statis CSS/JS)
     * - _next/image (optimasi gambar)
     * - favicon.ico
     * - File statis lainnya (.svg, .png, .jpg)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}