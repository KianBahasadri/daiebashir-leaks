import './globals.css'

export const metadata = {
  title: 'DAIEBASHIR_LEAKS.sec',
  description: 'Scaffold for migrating index.html into Next.js App Router',
  // keep viewport in parity with the legacy index.html to preserve
  // mobile scaling and responsive behavior
  viewport: 'width=device-width, initial-scale=1.0'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Preserve legacy charset/meta for parity */}
        <meta charSet="UTF-8" />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
