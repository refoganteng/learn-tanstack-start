import { createMiddleware, createServerFn } from '@tanstack/react-start'
import { getRequestHeaders } from '@tanstack/react-start/server'
import { auth } from '#/lib/auth'

/**
 * Server Function untuk cek session user aktif (dipakai di beforeLoad).
 */
export const getSessionFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({
      headers: getRequestHeaders(),
    })

    if (!session) return null

    return {
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      },
    }
  },
)

/**
 * Middleware untuk melindungi Server Function privat.
 * Wajib dipasang pada createServerFn yang membaca/mengubah data privat!
 */
export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const session = await auth.api.getSession({
      headers: getRequestHeaders(),
    })

    if (!session) {
      throw new Error('Unauthorized: silakan login terlebih dahulu.')
    }

    return next({
      context: {
        user: {
          id: session.user.id,
          name: session.user.name,
          email: session.user.email,
        },
      },
    })
  },
)
