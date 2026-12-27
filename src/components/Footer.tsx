export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-border py-8 text-sm text-muted-foreground">
      <div className="page-wrap flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p className="m-0">&copy; {year} learn-tanstack</p>
        <p className="m-0">TanStack Start + Drizzle + Base UI</p>
      </div>
    </footer>
  )
}
