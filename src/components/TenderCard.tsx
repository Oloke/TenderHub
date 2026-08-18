'use client'
import React from 'react'

type Tender = {
  id: string
  title: string
  reference: string
  organization: string
  category: string
  location: string
  publishedAt: string
  closingAt: string
  status: string
  estimatedValue?: string
}

export default function TenderCard({ tender }: { tender: Tender }) {
  return (
    <div className="bg-white shadow rounded p-4">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-text">{tender.title}</h3>
          <div className="text-sm text-gray-600 mt-1">{tender.organization} • {tender.location}</div>
          <div className="text-sm text-gray-500 mt-1">Ref: {tender.reference}</div>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-secondary">{tender.status}</div>
          <div className="text-sm text-gray-500">Closes: {tender.closingAt}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="text-sm text-gray-700">Category: {tender.category}</div>
        <a href={`/tenders/${tender.id}`} className="inline-block bg-primary text-white px-3 py-1 rounded">View Tender</a>
      </div>
    </div>
  )
}
