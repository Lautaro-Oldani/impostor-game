import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'El Impostor',
  description: 'Juego de deducción social para jugar con amigos. ¿Quién es el impostor?',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} dark`}>
      <body className="min-h-dvh flex flex-col bg-fondo text-texto font-sans antialiased">
        {children}
      </body>
    </html>
  )
}
