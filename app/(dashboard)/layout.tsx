import './dashboard.css'
import type { Metadata } from 'next'
import Shell from '@/components/dash/Shell'
import { requireUser } from '@/lib/dash'

export const metadata: Metadata = { title: 'Dashboard - Fastest Tesla' }
export const dynamic = 'force-dynamic'

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser()
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" />
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('ft-dash-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}" }} />
      </head>
      <body>
        <Shell initial={(user.name || user.email || 'A').slice(0, 1).toUpperCase()} email={user.email}>{children}</Shell>
      </body>
    </html>
  )
}
