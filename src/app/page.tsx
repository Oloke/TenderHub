import React from 'react'
import Link from 'next/link'

export default function Home() {
  return (
    <div>
      <section className="bg-white rounded shadow p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-primary">Discover Opportunities. Submit Competitive Bids. Grow Your Business.</h1>
            <p className="mt-3 text-gray-700">TenderHub connects businesses with procurement opportunities, making it easier to discover tenders, submit bids, and manage the procurement process digitally.</p>
            <div className="mt-5 flex gap-3">
              <Link href="/tenders" className="bg-secondary text-white px-4 py-2 rounded">Browse Tenders</Link>
              <Link href="/register" className="border border-secondary text-secondary px-4 py-2 rounded">Register as a Vendor</Link>
            </div>
          </div>
          <div className="w-full md:w-1/2">
            <div className="bg-bg p-6 rounded h-56 flex items-center justify-center text-gray-400">[Illustration Placeholder]</div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Featured Tenders</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-white shadow rounded p-6">Featured Tender Card (placeholder)</div>
          <div className="bg-white shadow rounded p-6">Featured Tender Card (placeholder)</div>
        </div>
      </section>
    </div>
  )
}
