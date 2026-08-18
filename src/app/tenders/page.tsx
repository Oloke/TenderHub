import React from 'react'
import TenderCard from '../../components/TenderCard'
import { mockTenders } from '../../lib/mockTenders'

export default function TendersPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Browse Tenders</h1>
        <div>
          <input placeholder="Search tenders, reference, organization..." className="border rounded px-3 py-2 w-64" />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {mockTenders.map((t) => (
          <TenderCard key={t.id} tender={t} />
        ))}
      </div>
    </div>
  )
}
