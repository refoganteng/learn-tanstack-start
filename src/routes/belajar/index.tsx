import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, BookOpen, Search, X } from 'lucide-react'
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

type BelajarSearch = {
  q?: string
  level?: Level
}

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
  component: BelajarListPage,
})

const topik = [
  {
    id: 'router',
    judul: 'TanStack Router',
    deskripsi:
      'File-based routing, type-safe Link, dynamic params ($id), dan URL search params.',
    level: 'pemula',
  },
  {
    id: 'query',
    judul: 'TanStack Query',
    deskripsi:
      'Fetch data API, caching otomatis, background refetch, dan mutation tanpa ribet useEffect.',
    level: 'pemula',
  },
  {
    id: 'start',
    judul: 'TanStack Start (SSR & Server Fn)',
    deskripsi:
      'Full-stack React dengan SSR, Route Loader, dan Server Functions yang aman & type-safe.',
    level: 'lanjutan',
  },
] as const

function BelajarListPage() {
  const { q = '', level = 'semua' } = Route.useSearch()
  const navigate = Route.useNavigate()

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
          Bab 1 — TanStack Router
        </Badge>
        <h1 className="display-title text-3xl font-bold tracking-tight sm:text-4xl">
          Daftar Materi TanStack
        </h1>
        <p className="text-muted-foreground">
          Coba ketik pencarian atau pilih level — state filternya otomatis
          tersimpan di URL!
        </p>
      </div>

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

              <CardFooter>
                <Link
                  to="/belajar/$id"
                  params={{ id: item.id }}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'sm',
                    className: 'w-full justify-between no-underline',
                  })}
                >
                  Buka Materi
                  <ArrowRight className="size-4" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </main>
  )
}
