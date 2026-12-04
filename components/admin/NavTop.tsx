'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Brand + "Dashboard" link at the top of the sidebar menu.
export default function NavTop() {
  const path = usePathname() || ''
  const home = path === '/admin' || path === '/admin/'
  return (
    <div className="ft-navtop">
      <Link href="/admin" className="ft-navtop__brand">
        <span className="ft-logo"><i>FASTEST</i> TESLA</span>
      </Link>
      <Link href="/admin" className={home ? 'ft-navtop__link ft-navtop__link--on' : 'ft-navtop__link'}>Dashboard</Link>
    </div>
  )
}
