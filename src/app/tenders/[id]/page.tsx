import React from 'react'
import { mockTenders } from '../../../lib/mockTenders'

export default function TenderDetail({ params }: { params: { id: string } }) {
  const tender = mockTenders.find((t) => t.id === params.id)
  if (!tender) return <div className="bg-white p-6 rounded shadow">Tender not found</div>
  return (
    <div className="bg-white p-6 rounded shadow">
      <h1 className="text-2xl font-bold">{tender.title}</h1>
      <div className="text-sm text-gray-600 mt-2">Ref: {tender.reference} • {tender.organization} • {tender.location}</div>
      <div className="mt-4">
        <h3 className="font-semibold">Scope of Work</h3>
        <p className="text-gray-700 mt-2">[Detailed scope and requirements go here — placeholder]</p>
      </div>
      <div className="mt-4 flex gap-3">
        <button className="bg-primary text-white px-4 py-2 rounded">Login to Submit Bid</button>
        <button className="border px-4 py-2 rounded">Save Tender</button>
        <button className="border px-4 py-2 rounded">Download Documents</button>
      </div>
    </div>
  )
}
