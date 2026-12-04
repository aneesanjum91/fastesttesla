'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { I } from './ui'

const NAV: [string, string, string][] = [
  ['Dashboard', '/dashboard', 'grid'], ['Posts', '/dashboard/posts', 'file'], ['Categories', '/dashboard/categories', 'tag'],
  ['Ads Manager', '/dashboard/ads', 'mega'], ['Media', '/dashboard/media', 'image'], ['Users', '/dashboard/users', 'users'],
  ['Permissions', '/dashboard/permissions', 'shield'], ['API Tokens', '/dashboard/tokens', 'key'], ['Settings', '/dashboard/settings', 'cog'],
]

export default function Shell({ children, initial, email }: { children: React.ReactNode; initial: string; email: string }) {
  const path = usePathname() || ''
  const router = useRouter()
  const [closed, setClosed] = useState(false)
  const [menu, setMenu] = useState(false)
  const on = (h: string) => (h === '/dashboard' ? path === h : path.startsWith(h))
  const toggleTheme = () => {
    const el = document.documentElement
    const next = el.dataset.theme === 'light' ? 'dark' : 'light'
    el.dataset.theme = next
    try { localStorage.setItem('ft-dash-theme', next) } catch {}
  }
  return (
    <div className={closed ? 'd-app d-app--closed' : 'd-app'}>
      <aside className="d-side">
        <Link href="/dashboard" className="d-brand"><I n="bolt" /> <span><b>Fastest</b>Tesla</span></Link>
        <div className="d-menu-label">Menu</div>
        <nav>
          {NAV.map(([label, href, icon]) => (
            <Link key={href} href={href} className={on(href) ? 'd-nav d-nav--on' : 'd-nav'}><I n={icon} />{label}</Link>
          ))}
        </nav>
        <a className="d-viewsite" href="/" target="_blank" rel="noopener noreferrer">View Website →</a>
      </aside>
      <div className="d-main">
        <header className="d-top">
          <button className="d-iconbtn" aria-label="Toggle sidebar" onClick={() => setClosed(!closed)}><I n="panel" /></button>
          <form className="d-search" onSubmit={(e) => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q'); router.push('/dashboard/posts?q=' + encodeURIComponent(String(q || ''))) }}>
            <I n="search" /><input name="q" placeholder="Search..." />
          </form>
          <button className="d-iconbtn d-theme" aria-label="Switch light / dark" onClick={toggleTheme}><I n="sun" /></button>
          <div className="d-avatar-wrap">
            <button className="d-avatar" onClick={() => setMenu(!menu)} aria-label="Account">{initial}</button>
            {menu && (
              <div className="d-pop" onMouseLeave={() => setMenu(false)}>
                <small>{email}</small>
                <a href="/admin/account">Account</a><a href="/admin">Payload admin</a><a href="/admin/logout">Log out</a>
              </div>
            )}
          </div>
        </header>
        <div className="d-page">{children}</div>
      </div>
    </div>
  )
}
