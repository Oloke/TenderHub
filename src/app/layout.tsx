import './globals.css'
import React from 'react'

export const metadata = {
  title: 'TenderHub',
  description: 'Discover Opportunities. Submit Competitive Bids. Grow Your Business.'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg text-text min-h-screen">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="text-primary font-bold text-xl">TenderHub</div>
              <nav className="hidden md:flex gap-4 text-sm text-gray-700">
                <a href="/tenders">Tenders</a>
                <a href="/how-it-works">How It Works</a>
                <a href="/categories">Categories</a>
                <a href="/for-vendors">For Vendors</a>
                <a href="/for-organizations">For Organizations</a>
              </nav>
            </div>
            <div className="flex gap-3">
              <a href="/login" className="text-sm text-gray-700">Login</a>
              <a href="/register" className="text-sm bg-secondary text-white px-3 py-1 rounded">Register</a>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  )
}
