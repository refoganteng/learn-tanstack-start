import { Link } from '@tanstack/react-router'
import BetterAuthHeader from '../integrations/better-auth/header-user.tsx'
import ThemeToggle from './ThemeToggle'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <nav className="page-wrap flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex flex-wrap items-center gap-1 sm:gap-2">
          <Link
            to="/"
            className="display-title mr-3 text-base font-bold tracking-tight text-foreground no-underline"
          >
            learn-tanstack
          </Link>

          <div className="flex flex-wrap items-center gap-1 text-sm font-medium">
            <Link
              to="/belajar"
              className="nav-link"
              activeProps={{ className: 'nav-link is-active' }}
            >
              Belajar
            </Link>
            <Link
              to="/query-lab"
              className="nav-link"
              activeProps={{ className: 'nav-link is-active' }}
            >
              Query Lab
            </Link>
            <Link
              to="/table-lab"
              className="nav-link"
              activeProps={{ className: 'nav-link is-active' }}
            >
              Table Lab
            </Link>
            <Link
              to="/form-lab"
              className="nav-link"
              activeProps={{ className: 'nav-link is-active' }}
            >
              Form Lab
            </Link>
            <Link
              to="/dashboard"
              className="nav-link"
              activeProps={{ className: 'nav-link is-active' }}
            >
              Dashboard
            </Link>

            <details className="relative">
              <summary className="nav-link cursor-pointer list-none">
                Demos
              </summary>
              <div className="absolute left-0 mt-2 min-w-44 rounded-md border border-border bg-popover p-1 shadow-sm">
                <a
                  href="/demo/drizzle"
                  className="block rounded-sm px-3 py-1.5 text-sm text-muted-foreground no-underline hover:bg-muted hover:text-foreground"
                >
                  Drizzle
                </a>
                <a
                  href="/demo/better-auth"
                  className="block rounded-sm px-3 py-1.5 text-sm text-muted-foreground no-underline hover:bg-muted hover:text-foreground"
                >
                  Better Auth
                </a>
                <a
                  href="/demo/tanstack-query"
                  className="block rounded-sm px-3 py-1.5 text-sm text-muted-foreground no-underline hover:bg-muted hover:text-foreground"
                >
                  TanStack Query
                </a>
              </div>
            </details>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <BetterAuthHeader />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
