import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ShelfOrigin } from '../lib/shelfReturn'

/** Return directly to the shelf rather than relying on a history.go(-n)
 * guess: embedded games can have their own browser-history entries. */
export default function ShelfBackLink({ origin, fallback, className, children }: {
  origin: ShelfOrigin | null
  fallback: string
  className?: string
  children: ReactNode
}) {
  return (
    <Link
      to={origin?.path ?? fallback}
      state={origin ? { restoreShelf: origin } : undefined}
      replace={Boolean(origin)}
      className={className}
    >
      {children}
    </Link>
  )
}
