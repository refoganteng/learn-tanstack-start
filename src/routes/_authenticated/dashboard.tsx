import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { count } from 'drizzle-orm'
import { LogOut, ShieldCheck, UserCheck } from 'lucide-react'
import { db } from '#/db/index'
import { materi } from '#/db/schema'
import { authClient } from '#/lib/auth-client'
import { authMiddleware } from '#/lib/auth-middleware'
import { Badge } from '#/components/ui/badge'
import { Button, buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

// Lapis 2: Server Function dilindungi authMiddleware (tidak bisa ditembak tanpa session!)
const getProtectedStats = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const [result] = await db.select({ total: count() }).from(materi)

    return {
      totalMateri: result?.total ?? 0,
      checkedBy: context.user.email,
      serverTime: new Date().toLocaleTimeString('id-ID'),
    }
  })

export const Route = createFileRoute('/_authenticated/dashboard')({
  loader: () => getProtectedStats(),
  component: DashboardPage,
})

function DashboardPage() {
  const router = useRouter()
  // User otomatis tersedia & type-safe dari beforeLoad di _authenticated.tsx!
  const { user } = Route.useRouteContext()
  const stats = Route.useLoaderData()

  const handleSignOut = async () => {
    await authClient.signOut()
    await router.invalidate()
    await router.navigate({ to: '/demo/better-auth' })
  }

  return (
    <main className="page-wrap px-4 py-12">
      <div className="mb-8 space-y-2">
        <Badge variant="secondary" className="gap-1.5">
          <ShieldCheck className="size-3" />
          Bab 6 — Auth Guard &amp; Middleware
        </Badge>
        <h1 className="display-title text-3xl font-bold tracking-tight sm:text-4xl">
          Dashboard Privat
        </h1>
        <p className="text-muted-foreground">
          Halaman ini berada di <code>src/routes/_authenticated/dashboard.tsx</code>{' '}
          tapi URL-nya tetap bersih: <code>/dashboard</code>!
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="size-4" />
              Session Aktif (dari <code>beforeLoad</code>)
            </CardTitle>
            <CardDescription>
              Diisi otomatis lewat <code>Route.useRouteContext()</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground">Nama: </span>
              <strong>{user.name}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">Email: </span>
              <strong>{user.email}</strong>
            </div>
            <div className="pt-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleSignOut}
              >
                <LogOut className="size-4" />
                Sign Out
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-4" />
              Data dari <code>authMiddleware</code>
            </CardTitle>
            <CardDescription>
              Diambil lewat <code>getProtectedStats</code> yang diproteksi di
              level server.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <span className="text-muted-foreground">Total Materi di DB: </span>
              <Badge variant="secondary">{stats.totalMateri} materi</Badge>
            </div>
            <div>
              <span className="text-muted-foreground">Diverifikasi untuk: </span>
              <code>{stats.checkedBy}</code>
            </div>
            <div>
              <span className="text-muted-foreground">Waktu server: </span>
              <strong>{stats.serverTime}</strong>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                to="/form-lab"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'sm',
                  className: 'no-underline',
                })}
              >
                Buka Form Lab
              </Link>
              <Link
                to="/table-lab"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'sm',
                  className: 'no-underline',
                })}
              >
                Buka Table Lab
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
