import { Link, createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { ArrowLeft, BookOpen } from 'lucide-react'
import { db } from '#/db/index'
import { materi } from '#/db/schema'
import { Badge } from '#/components/ui/badge'
import { buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

const getMateriById = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    const [item] = await db.select().from(materi).where(eq(materi.id, id))
    return item ?? null
  })

export const Route = createFileRoute('/belajar/$id')({
  loader: ({ params }) => getMateriById({ data: params.id }),
  component: BelajarDetailPage,
})

function BelajarDetailPage() {
  const { id } = Route.useParams()
  const materiItem = Route.useLoaderData()

  return (
    <main className="page-wrap px-4 py-12">
      <div className="mb-6">
        <Link
          to="/belajar"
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
            {materiItem && (
              <Badge variant="outline" className="capitalize">
                {materiItem.level}
              </Badge>
            )}
          </div>
          <CardTitle className="text-2xl">
            {materiItem ? materiItem.judul : `Materi "${id}" tidak ditemukan`}
          </CardTitle>
          <CardDescription>
            {materiItem
              ? materiItem.ringkasan
              : 'Coba pilih materi yang tersedia dari halaman daftar.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {materiItem ? (
            <p className="text-sm text-muted-foreground">
              {materiItem.deskripsi}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Data tidak ditemukan di tabel <code>materi</code> untuk{' '}
              <code>id = &quot;{id}&quot;</code>.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
