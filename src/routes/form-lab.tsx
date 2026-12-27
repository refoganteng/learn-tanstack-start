import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { createServerFn, useServerFn } from '@tanstack/react-start'
import { useForm } from '@tanstack/react-form'
import { useQueryClient } from '@tanstack/react-query'
import { eq } from 'drizzle-orm'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Loader2,
  RotateCcw,
  Save,
} from 'lucide-react'
import { z } from 'zod'
import { db } from '#/db/index'
import { materi } from '#/db/schema'
import { Badge } from '#/components/ui/badge'
import { Button, buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Input } from '#/components/ui/input'

// 1. Satu Schema Zod dipakai di Client (TanStack Form) DAN Server (createServerFn)!
const materiFormSchema = z.object({
  id: z
    .string()
    .min(2, 'Slug minimal 2 karakter')
    .max(40, 'Slug maksimal 40 karakter')
    .regex(/^[a-z0-9-]+$/, 'Hanya huruf kecil, angka, dan tanda hubung (-)'),
  judul: z.string().min(3, 'Judul minimal 3 karakter'),
  deskripsi: z.string().min(10, 'Deskripsi minimal 10 karakter'),
  ringkasan: z.string().min(10, 'Ringkasan minimal 10 karakter'),
  level: z.enum(['pemula', 'lanjutan']),
})

type MateriFormValues = z.infer<typeof materiFormSchema>

// 2. Server Function untuk Async Validation: cek apakah slug sudah dipakai di DB
const checkSlugAvailable = createServerFn({ method: 'GET' })
  .validator((id: string) => id)
  .handler(async ({ data: id }) => {
    const [existing] = await db
      .select({ id: materi.id })
      .from(materi)
      .where(eq(materi.id, id))
    return { available: !existing }
  })

// 3. Server Function untuk simpan materi baru (validasi ulang pakai schema Zod yang sama!)
const createMateriValidated = createServerFn({ method: 'POST' })
  .validator((data: MateriFormValues) => materiFormSchema.parse(data))
  .handler(async ({ data }) => {
    const [existing] = await db
      .select({ id: materi.id })
      .from(materi)
      .where(eq(materi.id, data.id))

    if (existing) {
      throw new Error(`Slug "${data.id}" sudah terpakai di database.`)
    }

    const all = await db.select({ id: materi.id }).from(materi)

    const [created] = await db
      .insert(materi)
      .values({
        ...data,
        urutan: all.length + 1,
      })
      .returning()

    return created
  })

export const Route = createFileRoute('/form-lab')({
  component: FormLabPage,
})

// Helper kecil untuk membaca pesan error dari string atau Standard Schema (Zod)
function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') return error
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message
  }
  return String(error)
}

function FormLabPage() {
  const queryClient = useQueryClient()
  const checkSlugFn = useServerFn(checkSlugAvailable)
  const createMateriFn = useServerFn(createMateriValidated)

  const [savedId, setSavedId] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  const defaultValues: MateriFormValues = {
    id: '',
    judul: '',
    deskripsi: '',
    ringkasan: '',
    level: 'pemula',
  }

  // 4. Inisialisasi TanStack Form dengan Zod Standard Schema
  const form = useForm({
    defaultValues,
    validators: {
      onChange: materiFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null)
      setSavedId(null)
      try {
        const created = await createMateriFn({ data: value })
        setSavedId(created.id)
        // Sinkronkan cache ['materi'] di /query-lab dan /table-lab!
        await queryClient.invalidateQueries({ queryKey: ['materi'] })
        form.reset()
      } catch (err) {
        setServerError(
          err instanceof Error ? err.message : 'Gagal menyimpan materi.',
        )
      }
    },
  })

  return (
    <main className="page-wrap px-4 py-12">
      <div className="mb-8 space-y-2">
        <Badge variant="secondary" className="gap-1.5">
          <ClipboardList className="size-3" />
          Bab 5 — TanStack Form + Zod
        </Badge>
        <h1 className="display-title text-3xl font-bold tracking-tight sm:text-4xl">
          TanStack Form Playground
        </h1>
        <p className="text-muted-foreground">
          Validasi sinkron pakai <strong>Zod</strong> + validasi{' '}
          <strong>async ke PostgreSQL</strong> untuk cek ketersediaan slug
          secara live!
        </p>
      </div>

      {savedId && (
        <Card className="mb-6 border-emerald-500/40 bg-emerald-500/5">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>
                Materi <code>{savedId}</code> berhasil disimpan ke PostgreSQL!
              </span>
            </div>
            <Link
              to="/belajar/$id"
              params={{ id: savedId }}
              className={buttonVariants({
                variant: 'outline',
                size: 'xs',
                className: 'no-underline',
              })}
            >
              Lihat Halaman Detail
              <ArrowRight className="size-3" />
            </Link>
          </CardContent>
        </Card>
      )}

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Tambah Materi Baru (Validated)</CardTitle>
          <CardDescription>
            Coba ketik slug <code>router</code> atau <code>query</code> di kolom
            Slug untuk melihat <strong>Async Validation</strong> ngecek langsung
            ke PostgreSQL!
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              form.handleSubmit()
            }}
            className="space-y-5"
          >
            {/* Field 1: Slug (id) dengan Async Validation ke PostgreSQL */}
            <form.Field
              name="id"
              validators={{
                onChangeAsyncDebounceMs: 400,
                onChangeAsync: async ({ value }) => {
                  if (!/^[a-z0-9-]{2,}$/.test(value)) return undefined
                  const res = await checkSlugFn({ data: value })
                  if (!res.available) {
                    return `Slug "${value}" sudah dipakai di PostgreSQL!`
                  }
                  return undefined
                },
              }}
            >
              {(field) => {
                const showErrors =
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0
                const isValidSlug =
                  field.state.meta.isTouched &&
                  !field.state.meta.isValidating &&
                  field.state.meta.errors.length === 0 &&
                  field.state.value.length >= 2

                return (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={field.name}
                        className="text-sm font-medium"
                      >
                        Slug / ID Unik
                      </label>
                      {field.state.meta.isValidating && (
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Loader2 className="size-3 animate-spin" />
                          Cek ke DB...
                        </span>
                      )}
                      {isValidSlug && (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="size-3" />
                          Slug tersedia
                        </span>
                      )}
                    </div>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) =>
                        field.handleChange(e.target.value.toLowerCase())
                      }
                      placeholder="contoh: tanstack-virtual"
                      aria-invalid={showErrors}
                    />
                    {showErrors && (
                      <p className="text-xs text-destructive">
                        {getErrorMessage(field.state.meta.errors[0])}
                      </p>
                    )}
                  </div>
                )
              }}
            </form.Field>

            {/* Field 2: Judul */}
            <form.Field name="judul">
              {(field) => {
                const showErrors =
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0
                return (
                  <div className="space-y-1.5">
                    <label htmlFor={field.name} className="text-sm font-medium">
                      Judul Materi
                    </label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="contoh: TanStack Virtual"
                      aria-invalid={showErrors}
                    />
                    {showErrors && (
                      <p className="text-xs text-destructive">
                        {getErrorMessage(field.state.meta.errors[0])}
                      </p>
                    )}
                  </div>
                )
              }}
            </form.Field>

            {/* Field 3: Level */}
            <form.Field name="level">
              {(field) => (
                <div className="space-y-1.5">
                  <span className="block text-sm font-medium">Level</span>
                  <div className="flex gap-2">
                    {(['pemula', 'lanjutan'] as const).map((lv) => (
                      <Button
                        key={lv}
                        type="button"
                        size="sm"
                        variant={
                          field.state.value === lv ? 'default' : 'outline'
                        }
                        onClick={() => field.handleChange(lv)}
                        className="capitalize"
                      >
                        {lv}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </form.Field>

            {/* Field 4: Deskripsi */}
            <form.Field name="deskripsi">
              {(field) => {
                const showErrors =
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0
                return (
                  <div className="space-y-1.5">
                    <label htmlFor={field.name} className="text-sm font-medium">
                      Deskripsi Singkat
                    </label>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Minimal 10 karakter..."
                      aria-invalid={showErrors}
                    />
                    {showErrors && (
                      <p className="text-xs text-destructive">
                        {getErrorMessage(field.state.meta.errors[0])}
                      </p>
                    )}
                  </div>
                )
              }}
            </form.Field>

            {/* Field 5: Ringkasan */}
            <form.Field name="ringkasan">
              {(field) => {
                const showErrors =
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0
                return (
                  <div className="space-y-1.5">
                    <label htmlFor={field.name} className="text-sm font-medium">
                      Ringkasan Detail
                    </label>
                    <textarea
                      id={field.name}
                      name={field.name}
                      rows={3}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      placeholder="Penjelasan lengkap untuk halaman detail (minimal 10 karakter)..."
                      aria-invalid={showErrors}
                      className="w-full rounded-md border border-input bg-transparent px-2.5 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30"
                    />
                    {showErrors && (
                      <p className="text-xs text-destructive">
                        {getErrorMessage(field.state.meta.errors[0])}
                      </p>
                    )}
                  </div>
                )
              }}
            </form.Field>

            {serverError && (
              <p className="text-sm text-destructive">{serverError}</p>
            )}

            {/* 5. form.Subscribe: tombol reaktif tanpa re-render seluruh form */}
            <form.Subscribe
              selector={(state) => [
                state.canSubmit,
                state.isSubmitting,
                state.isDirty,
              ]}
            >
              {([canSubmit, isSubmitting, isDirty]) => (
                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!isDirty || isSubmitting}
                    onClick={() => form.reset()}
                  >
                    <RotateCcw className="size-4" />
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!canSubmit || isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Save className="size-4" />
                    )}
                    {isSubmitting ? 'Menyimpan...' : 'Simpan Materi'}
                  </Button>
                </div>
              )}
            </form.Subscribe>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
