export const metadata = {
  title: 'GTA V Auth',
  description: 'Secure code sharing for GTA V account access',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: '#080810', minHeight: '100vh' }}>
        {children}
      </body>
    </html>
  )
}
