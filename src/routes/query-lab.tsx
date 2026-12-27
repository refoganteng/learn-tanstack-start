import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import {
  queryOptions,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query'
import { asc, eq } from 'drizzle-orm'
import {
  ArrowRight,
  FlaskConical,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { db } from '#/db/index'
import { materi } from '#/db/schema'
import type { Materi } from '#/db/schema'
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

type MateriLevel = 'pemula' | 'lanjutan'

type CreateMateriInput = {
  judul: string
  deskripsi: string
  level: MateriLevel
}

// 1. Server Functions (tetap jalan 100% di server)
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

// 2. queryOptions: definisi cache terpusat (dipakai di loader & komponen)
const materiQueryOptions = queryOptions({
  queryKey: ['materi'],
  queryFn: () => getMateriList(),
  // Data dianggap "fresh" selama 10 detik (lihat warnanya di Query Devtools!)
  staleTime: 10_000,
})

export const Route = createFileRoute('/query-lab')({
  // Prefetch di server (SSR) supaya langsung siap tanpa loading spinner awal
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(materiQueryOptions),
  component: QueryLabPage,
})

function QueryLabPage() {
  const queryClient = useQueryClient()

  // 3. Baca data dari TanStack Query Cache
  const {
    data: daftarMateri,
    isFetching,
    dataUpdatedAt,
    refetch,
  } = useSuspenseQuery(materiQueryOptions)

  const createMateriFn = useServerFn(createMateri)
  const deleteMateriFn = useServerFn(deleteMateri)

  const [judul, setJudul] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [level, setLevel] = useState<MateriLevel>('pemula')

  // 4. useMutation untuk CREATE (loading & error otomatis dikelola!)
  const createMutation = useMutation({
    mutationFn: (input: CreateMateriInput) => createMateriFn({ data: input }),
    onSuccess: () => {
      setJudul('')
      setDeskripsi('')
      setLevel('pemula')
      // Tandai cache ['materi'] sebagai stale -> otomatis refetch di background!
      queryClient.invalidateQueries({ queryKey: materiQueryOptions.queryKey })
    },
  })

  // 5. useMutation + OPTIMISTIC UPDATE untuk DELETE (hilang 0 ms di UI!)
  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteMateriFn({ data: id }),
    onMutate: async (deletedId) => {
      // Batalkan refetch yang sedang berjalan biar nggak menimpa update optimis
      await queryClient.cancelQueries({ queryKey: materiQueryOptions.queryKey })

      // Simpan snapshot data lama untuk jaga-jaga rollback jika error
      const previous = queryClient.getQueryData<Array<Materi>>(
        materiQueryOptions.queryKey,
      )

      // Langsung hapus dari cache UI sebelum server selesai!
      queryClient.setQueryData<Array<Materi>>(
        materiQueryOptions.queryKey,
        (old = []) => old.filter((item) => item.id !== deletedId),
      )

      return { previous }
    },
    onError: (_err, _deletedId, context) => {
      // Kalau gagal di server, kembalikan data lama
      if (context?.previous) {
        queryClient.setQueryData(materiQueryOptions.queryKey, context.previous)
      }
    },
    onSettled: () => {
      // Sinkronkan ulang dengan server agar 100% akurat
      queryClient.invalidateQueries({ queryKey: materiQueryOptions.queryKey })
    },
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    createMutation.mutate({ judul, deskripsi, level })
  }

  const lastUpdatedText = new Date(dataUpdatedAt).toLocaleTimeString('id-ID')

  return (
    <main className="page-wrap px-4 py-12">
      <div className="mb-8 space-y-2">
        <Badge variant="secondary" className="gap-1.5">
          <FlaskConical className="size-3" />
          Bab 3 — TanStack Query Lab
        </Badge>
        <h1 className="display-title text-3xl font-bold tracking-tight sm:text-4xl">
          TanStack Query Playground
        </h1>
        <p className="text-muted-foreground">
          Buka <strong>TanStack Devtools</strong> di pojok kanan bawah → tab{' '}
          <strong>TanStack Query</strong> untuk mengintip status cache{' '}
          <code>[&quot;materi&quot;]</code> secara live!
        </p>
      </div>

      {/* Panel Status Cache Live */}
      <Card className="mb-6">
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant={isFetching ? 'default' : 'secondary'}>
              {isFetching ? 'Fetching di background...' : 'Idle (dari cache)'}
            </Badge>
            <span className="text-muted-foreground">
              Terakhir sinkron: <strong>{lastUpdatedText}</strong>
            </span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">
              Total: <strong>{daftarMateri.length}</strong> materi
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isFetching}
              onClick={() => refetch()}
            >
              <RefreshCw
                className={`size-4 ${isFetching ? 'animate-spin' : ''}`}
              />
              Refetch Manual
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                queryClient.invalidateQueries({
                  queryKey: materiQueryOptions.queryKey,
                })
              }
            >
              <Sparkles className="size-4" />
              Invalidate Cache
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Form Tambah Materi pakai useMutation */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Plus className="size-4" />
            Tambah Materi via <code>useMutation</code>
          </CardTitle>
          <CardDescription>
            Tidak perlu <code>useState</code> manual untuk loading/error —
            langsung baca <code>createMutation.isPending</code> &amp;{' '}
            <code>createMutation.error</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-12">
            <Input
              type="text"
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Judul materi baru..."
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
                variant={level === 'pemula' ? 'default' : 'outline'}
                onClick={() => setLevel('pemula')}
                className="flex-1"
              >
                Pemula
              </Button>
              <Button
                type="button"
                size="sm"
                variant={level === 'lanjutan' ? 'default' : 'outline'}
                onClick={() => setLevel('lanjutan')}
                className="flex-1"
              >
                Lanjutan
              </Button>
            </div>
            <div className="flex items-center justify-between gap-3 sm:col-span-12">
              {createMutation.error ? (
                <p className="text-sm text-destructive">
                  {createMutation.error.message}
                </p>
              ) : (
                <span />
              )}
              <Button
                type="submit"
                size="sm"
                disabled={createMutation.isPending}
              >
                <Plus className="size-4" />
                {createMutation.isPending ? 'Menyimpan...' : 'Simpan (Mutation)'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Grid Materi dengan Optimistic Delete */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {daftarMateri.map((item) => (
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
                Buka Detail
                <ArrowRight className="size-4" />
              </Link>
              <Button
                type="button"
                variant="destructive"
                size="icon-sm"
                aria-label={`Hapus ${item.judul}`}
                onClick={() => deleteMutation.mutate(item.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </main>
  )
}
