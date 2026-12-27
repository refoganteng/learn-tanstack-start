import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Badge } from '#/components/ui/badge'
import { buttonVariants } from '#/components/ui/button'
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'

export const Route = createFileRoute('/')({ component: HomePage })

const labs = [
  {
    bab: 'Bab 1 & 2',
    judul: 'Router & Server Functions',
    deskripsi:
      'File-based routing, dynamic params ($id), search params, dan CRUD Drizzle ke PostgreSQL.',
    to: '/belajar' as const,
  },
  {
    bab: 'Bab 3',
    judul: 'TanStack Query Lab',
    deskripsi:
      'Cache queryOptions, staleTime, background refetch, useMutation, dan optimistic delete.',
    to: '/query-lab' as const,
  },
  {
    bab: 'Bab 4',
    judul: 'TanStack Table v9 Lab',
    deskripsi:
      'Headless table modular dengan sorting, global search, column filter, dan pagination.',
    to: '/table-lab' as const,
  },
  {
    bab: 'Bab 5',
    judul: 'TanStack Form + Zod',
    deskripsi:
      'Validasi client & server dengan 1 schema Zod dan async validation slug ke database.',
    to: '/form-lab' as const,
  },
  {
    bab: 'Bab 6',
    judul: 'Auth Guard & Middleware',
    deskripsi:
      'Pathless layout _authenticated, beforeLoad redirect, dan proteksi server function.',
    to: '/dashboard' as const,
  },
]

function HomePage() {
  return (
    <main className="page-wrap px-4 py-14">
      <section className="mb-10 max-w-2xl space-y-3">
        <p className="island-kicker">TanStack Start Playground</p>
        <h1 className="display-title text-4xl font-bold tracking-tight sm:text-5xl">
          Belajar TanStack dari 0.
        </h1>
        <p className="text-base text-muted-foreground">
          Satu workspace full-stack untuk latihan Router, Start Server
          Functions, Query, Table v9, Form, Drizzle, dan Better Auth.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {labs.map((lab) => (
          <Card key={lab.to} className="justify-between">
            <CardHeader>
              <Badge variant="secondary" className="mb-1">
                {lab.bab}
              </Badge>
              <CardTitle>{lab.judul}</CardTitle>
              <CardDescription>{lab.deskripsi}</CardDescription>
            </CardHeader>
            <CardFooter>
              <Link
                to={lab.to}
                className={buttonVariants({
                  variant: 'outline',
                  size: 'sm',
                  className: 'w-full justify-between no-underline',
                })}
              >
                Buka Lab
                <ArrowRight className="size-4" />
              </Link>
            </CardFooter>
          </Card>
        ))}
      </section>
    </main>
  )
}
