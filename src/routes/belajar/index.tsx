import { useState } from 'react'
import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { asc, eq } from 'drizzle-orm'
import { ArrowRight, BookOpen, Plus, Search, Trash2, X } from 'lucide-react'
import { db } from '#/db/index'
import { materi } from '#/db/schema'
import { Badge } from '#/components/ui/badge'
import { Button, buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Input } from '#/components/ui/input'

type Level = 'semua' | 'pemula' | 'lanjutan'
type MateriLevel = 'pemula' | 'lanjutan'

type BelajarSearch = {
  q?: string
  level?: Level
}

type CreateMateriInput = {
  judul: string
  deskripsi: string
  level: MateriLevel
}

const getMateriList = createServerFn({ method: 'GET' }).handler(async () => {
  return await db.select().from(materi).orderBy(asc(materi.urutan))
})

const createMateri = createServerFn({ method: 'POST' })
  .validator((data: CreateMateriInput) => {
    const judul = data.judul.trim()
    const deskripsi = data.deskripsi.trim()
    if (!judul || !deskripsi) {
      throw new Error('Judul dan deskripsi wajib diisi.')
    }
    const level: MateriLevel =
      data.level === 'lanjutan' ? 'lanjutan' : 'pemula'
    return { judul, deskripsi, level }
  })
  .handler(async ({ data }) => {
    const slugBase = data.judul
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    const id = `${slugBase || 'materi'}-${Date.now().toString(36)}`

    const existing = await db.select({ id: materi.id }).from(materi)

    const [created] = await db
      .insert(materi)
      .values({
        id,
        judul: data.judul,
        deskripsi: data.deskripsi,
        ringkasan: data.deskripsi,
        level: data.level,
        urutan: existing.length + 1,
      })
      .returning()

    return created
  })

const deleteMateri = createServerFn({ method: 'POST' })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    await db.delete(materi).where(eq(materi.id, id))
    return { deletedId: id }
  })

export const Route = createFileRoute('/belajar/')({
  validateSearch: (search: Record<string, unknown>): BelajarSearch => ({
    q:
      typeof search.q === 'string' && search.q.length > 0
        ? search.q
        : undefined,
    level:
      search.level === 'pemula' || search.level === 'lanjutan'
        ? search.level
        : undefined,
  }),
  loader: () => getMateriList(),
  component: BelajarListPage,
})

function BelajarListPage() {
  const router = useRouter()
  const topik = Route.useLoaderData()
  const { q = '', level = 'semua' } = Route.useSearch()
  const navigate = Route.useNavigate()

  const createMateriFn = useServerFn(createMateri)
  const deleteMateriFn = useServerFn(deleteMateri)

  const [judul, setJudul] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [newLevel, setNewLevel] = useState<MateriLevel>('pemula')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg(null)
    setIsSubmitting(true)
    try {
      await createMateriFn({
        data: { judul, deskripsi, level: newLevel },
      })
      setJudul('')
      setDeskripsi('')
      setNewLevel('pemula')
      await router.invalidate()
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal menambahkan materi.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    try {
      await deleteMateriFn({ data: id })
      await router.invalidate()
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = topik.filter((item) => {
    const cocokLevel = level === 'semua' || item.level === level
    const cocokQuery =
      item.judul.toLowerCase().includes(q.toLowerCase()) ||
      item.deskripsi.toLowerCase().includes(q.toLowerCase())
    return cocokLevel && cocokQuery
  })

  return (
    <main className="page-wrap px-4 py-12">
      <div className="mb-8 space-y-2">
        <Badge variant="secondary" className="gap-1.5">
          <BookOpen className="size-3" />
          Bab 2 — Server Fn &amp; PostgreSQL
        </Badge>
        <h1 className="display-title text-3xl font-bold tracking-tight sm:text-4xl">
          Daftar Materi TanStack
        </h1>
        <p className="text-muted-foreground">
          Data diambil &amp; disimpan langsung ke PostgreSQL lewat TanStack
          Start Server Functions.
        </p>
      </div>

      {/* Form Tambah Materi (POST Server Function) */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Plus className="size-4" />
            Tambah Materi Baru
          </CardTitle>
          <CardDescription>
            Disimpan ke tabel <code>materi</code> pakai{' '}
            <code>createServerFn</code> + <code>router.invalidate()</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-12">
            <Input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Judul materi (misal: TanStack Virtual)"
              className="sm:col-span-4"
              required
            />
            <Input
              type="text"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Deskripsi singkat..."
              className="sm:col-span-5"
              required
            />
            <div className="flex items-center gap-2 sm:col-span-3">
              <Button
                type="button"
                size="sm"
                variant={newLevel === 'pemula' ? 'default' : 'outline'}
                onClick={() => setNewLevel('pemula')}
                className="flex-1"
              >
                Pemula
              </Button>
              <Button
                type="button"
                size="sm"
                variant={newLevel === 'lanjutan' ? 'default' : 'outline'}
                onClick={() => setNewLevel('lanjutan')}
                className="flex-1"
              >
                Lanjutan
              </Button>
            </div>
            <div className="flex items-center justify-between gap-3 sm:col-span-12">
              {errorMsg ? (
                <p className="text-sm text-destructive">{errorMsg}</p>
              ) : (
                <span />
              )}
              <Button type="submit" size="sm" disabled={isSubmitting}>
                <Plus className="size-4" />
                {isSubmitting ? 'Menyimpan...' : 'Simpan ke DB'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Filter & Search bar */}
      <Card className="mb-8">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              value={q}
              onChange={(e) =>
                navigate({
                  search: (prev) => ({
                    ...prev,
                    q: e.target.value || undefined,
                  }),
                })
              }
              placeholder="Cari materi TanStack..."
              className="pl-9 pr-9"
            />
            {q && (
              <button
                type="button"
                onClick={() =>
                  navigate({
                    search: (prev) => ({ ...prev, q: undefined }),
                  })
                }
                aria-label="Hapus pencarian"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['semua', 'pemula', 'lanjutan'] as const).map((lv) => (
              <Button
                key={lv}
                type="button"
                size="sm"
                variant={level === lv ? 'default' : 'outline'}
                onClick={() =>
                  navigate({
                    search: (prev) => ({
                      ...prev,
                      level: lv === 'semua' ? undefined : lv,
                    }),
                  })
                }
                className="capitalize"
              >
                {lv}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daftar kartu materi */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="items-center py-8 text-center">
            <p className="text-muted-foreground">
              Tidak ada materi yang cocok dengan filter tersebut.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                navigate({ search: { q: undefined, level: undefined } })
              }
            >
              Reset Filter
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Card
              key={item.id}
              className="justify-between transition-shadow hover:shadow-md"
            >
              <CardHeader>
                <CardTitle>{item.judul}</CardTitle>
                <CardAction>
                  <Badge
                    variant={item.level === 'pemula' ? 'secondary' : 'outline'}
                    className="capitalize"
                  >
                    {item.level}
                  </Badge>
                </CardAction>
                <CardDescription>{item.deskripsi}</CardDescription>
              </CardHeader>

              <CardFooter className="gap-2">
                <Link
                  to="/belajar/$id"
                  params={{ id: item.id }}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'sm',
                    className: 'flex-1 justify-between no-underline',
                  })}
                >
                  Buka Materi
                  <ArrowRight className="size-4" />
                </Link>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-sm"
                  aria-label={`Hapus ${item.judul}`}
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </main>
  )
}
