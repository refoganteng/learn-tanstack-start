import { createFileRoute, redirect } from '@tanstack/react-router'
import { getSessionFn } from '#/lib/auth-middleware'

/**
 * Pathless Layout Route (`_authenticated`).
 * Tanda underscore (_) artinya nama folder ini TIDAK muncul di URL!
 * Semua file di dalam `src/routes/_authenticated/` otomatis terproteksi.
 */
export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async () => {
    const session = await getSessionFn()

    if (!session) {
      throw redirect({
        to: '/demo/better-auth',
      })
    }

    // Kembalikan `user` ke route context agar bisa dibaca semua child route!
    return {
      user: session.user,
    }
  },
})
