import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, BookOpen } from 'lucide-react'
import { Badge } from '#/components/ui/badge'
import { buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

export const Route = createFileRoute('/belajar/$id')({
  component: BelajarDetailPage,
})

const detailMateri: Record<
  string,
  { judul: string; level: string; ringkasan: string }
> = {
  router: {
    judul: 'TanStack Router',
    level: 'pemula',
    ringkasan:
      'Mengatur navigasi, dynamic route ($id), dan URL search params secara 100% type-safe.',
  },
  query: {
    judul: 'TanStack Query',
    level: 'pemula',
    ringkasan:
      'Mengelola server state: fetching, caching, loading/error state, dan sinkronisasi data otomatis.',
  },
  start: {
    judul: 'TanStack Start (SSR & Server Fn)',
    level: 'lanjutan',
    ringkasan:
      'Framework full-stack React dengan SSR, Route Loader, dan Server Functions.',
  },
}

function BelajarDetailPage() {
  const { id } = Route.useParams()
  const materi = detailMateri[id]

  return (
    <main className="page-wrap px-4 py-12">
      <div className="mb-6">
        <Link
          to="/belajar"
          search={{ level: 'semua' }}
          className={buttonVariants({
            variant: 'ghost',
            size: 'sm',
            className: 'no-underline',
          })}
        >
          <ArrowLeft className="size-4" />
          Kembali ke Daftar
        </Link>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <div className="mb-2 flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <BookOpen className="size-3" />
              Param: {id}
            </Badge>
            {materi && (
              <Badge variant="outline" className="capitalize">
                {materi.level}
              </Badge>
            )}
          </div>
          <CardTitle className="text-2xl">
            {materi ? materi.judul : `Materi "${id}" tidak ditemukan`}
          </CardTitle>
          <CardDescription>
            {materi
              ? materi.ringkasan
              : 'Coba pilih materi yang tersedia dari halaman daftar.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <p className="text-sm text-muted-foreground">
            Halaman ini membaca parameter dinamis dari URL lewat{' '}
            <code>Route.useParams()</code> dengan nilai{' '}
            <code>id = &quot;{id}&quot;</code>.
          </p>
        </CardContent>
      </Card>
    </main>
  )
}
