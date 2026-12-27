import { Link, createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import {
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import { asc } from 'drizzle-orm'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Table2,
  X,
} from 'lucide-react'
import { db } from '#/db/index'
import { materi } from '#/db/schema'
import type { Materi } from '#/db/schema'
import { Badge } from '#/components/ui/badge'
import { Button, buttonVariants } from '#/components/ui/button'
import { Card, CardContent } from '#/components/ui/card'
import { Input } from '#/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '#/components/ui/table'

const getMateriForTable = createServerFn({ method: 'GET' }).handler(
  async () => {
    return await db.select().from(materi).orderBy(asc(materi.urutan))
  },
)

const materiTableQueryOptions = queryOptions({
  queryKey: ['materi'],
  queryFn: () => getMateriForTable(),
  staleTime: 10_000,
})

export const Route = createFileRoute('/table-lab')({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(materiTableQueryOptions),
  component: TableLabPage,
})

// 1. Daftarkan fitur yang dipakai saja (v9 modular & tree-shakeable!)
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
  },
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
  },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

// 2. Definisikan kolom di luar komponen (stabil & 100% type-safe)
const columnHelper = createColumnHelper<typeof features, Materi>()

const columns = columnHelper.columns([
  columnHelper.accessor('urutan', {
    header: '#',
    cell: (info) => (
      <span className="font-mono text-muted-foreground">
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor('judul', {
    header: 'Judul Materi',
    cell: (info) => <span className="font-medium">{info.getValue()}</span>,
  }),
  columnHelper.accessor('level', {
    header: 'Level',
    filterFn: 'equalsString',
    cell: (info) => {
      const val = info.getValue()
      return (
        <Badge
          variant={val === 'pemula' ? 'secondary' : 'outline'}
          className="capitalize"
        >
          {val}
        </Badge>
      )
    },
  }),
  columnHelper.accessor('deskripsi', {
    header: 'Deskripsi',
    enableSorting: false,
    cell: (info) => (
      <span className="block max-w-md truncate text-muted-foreground">
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.display({
    id: 'aksi',
    header: 'Aksi',
    cell: ({ row }) => (
      <Link
        to="/belajar/$id"
        params={{ id: row.original.id }}
        className={buttonVariants({
          variant: 'ghost',
          size: 'xs',
          className: 'no-underline',
        })}
      >
        Detail
        <ArrowRight className="size-3" />
      </Link>
    ),
  }),
])

function TableLabPage() {
  // Pakai cache ['materi'] yang SAMA dengan /query-lab!
  const { data } = useSuspenseQuery(materiTableQueryOptions)

  // 3. Rakit mesin TanStack Table v9 pakai useTable
  const table = useTable({
    features,
    columns,
    data,
    globalFilterFn: 'includesString',
    initialState: {
      pagination: {
        pageIndex: 0,
        pageSize: 3, // sengaja 3 baris/halaman biar langsung bisa tes pagination!
      },
    },
  })

  const globalFilter = (table.state.globalFilter as string | undefined) ?? ''
  const activeLevel =
    (table.getColumn('level')?.getFilterValue() as string | undefined) ??
    'semua'

  return (
    <main className="page-wrap px-4 py-12">
      <div className="mb-8 space-y-2">
        <Badge variant="secondary" className="gap-1.5">
          <Table2 className="size-3" />
          Bab 4 — TanStack Table v9
        </Badge>
        <h1 className="display-title text-3xl font-bold tracking-tight sm:text-4xl">
          TanStack Table Playground
        </h1>
        <p className="text-muted-foreground">
          Headless table engine: klik header untuk <strong>sorting</strong>,
          ketik untuk <strong>global search</strong>, filter{' '}
          <strong>kolom level</strong>, dan coba <strong>pagination</strong>!
        </p>
      </div>

      {/* Toolbar Search + Column Filter */}
      <Card className="mb-6">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              value={globalFilter}
              onChange={(e) => table.setGlobalFilter(e.target.value)}
              placeholder="Cari di semua kolom..."
              className="pl-9 pr-9"
            />
            {globalFilter && (
              <button
                type="button"
                onClick={() => table.setGlobalFilter('')}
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
                variant={activeLevel === lv ? 'default' : 'outline'}
                onClick={() =>
                  table
                    .getColumn('level')
                    ?.setFilterValue(lv === 'semua' ? undefined : lv)
                }
                className="capitalize"
              >
                {lv}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 4. Render UI pakai komponen <Table> shadcn/ui + <table.FlexRender /> */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    const canSort = header.column.getCanSort()
                    const sorted = header.column.getIsSorted()

                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className="inline-flex items-center gap-1.5 font-medium hover:text-foreground"
                          >
                            <table.FlexRender header={header} />
                            {sorted === 'asc' ? (
                              <ArrowUp className="size-3.5" />
                            ) : sorted === 'desc' ? (
                              <ArrowDown className="size-3.5" />
                            ) : (
                              <ArrowUpDown className="size-3.5 opacity-40" />
                            )}
                          </button>
                        ) : (
                          <table.FlexRender header={header} />
                        )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Tidak ada data yang cocok.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getAllCells().map((cell) => (
                      <TableCell key={cell.id}>
                        <table.FlexRender cell={cell} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Kontrol Pagination */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          Menampilkan <strong>{table.getRowModel().rows.length}</strong> dari{' '}
          <strong>{table.getFilteredRowModel().rows.length}</strong> materi
          (Halaman {table.state.pagination.pageIndex + 1} dari{' '}
          {Math.max(table.getPageCount(), 1)})
        </span>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            <ChevronLeft className="size-4" />
            Prev
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
    </main>
  )
}
