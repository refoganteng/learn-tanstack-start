import { Link, useRouter } from '@tanstack/react-router'
import { authClient } from '#/lib/auth-client'
import { Button, buttonVariants } from '#/components/ui/button'

export default function BetterAuthHeader() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return <div className="size-8 animate-pulse rounded-md bg-muted" />
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        {session.user.image ? (
          <img
            src={session.user.image}
            alt=""
            className="size-8 rounded-md object-cover"
          />
        ) : (
          <div className="flex size-8 items-center justify-center rounded-md bg-secondary text-xs font-semibold">
            {session.user.name?.charAt(0).toUpperCase() || 'U'}
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={async () => {
            await authClient.signOut()
            await router.invalidate()
          }}
        >
          Sign out
        </Button>
      </div>
    )
  }

  return (
    <Link
      to="/demo/better-auth"
      className={buttonVariants({
        variant: 'outline',
        size: 'sm',
        className: 'no-underline',
      })}
    >
      Sign in
    </Link>
  )
}
