import React from 'react'

async function fetchPending() {
  const res = await fetch('/api/admin/vendors')
  if (!res.ok) return []
  return res.json()
}

export default async function AdminVendorsPage() {
  const vendors = await fetchPending()
  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded shadow">
      <h1 className="text-xl font-semibold mb-4">Vendor Registrations (Admin)</h1>
      <div>
        {vendors.length === 0 && <div>No pending registrations</div>}
        {vendors.map((v: any) => (
          <div key={v.id} className="border-b py-3 flex justify-between items-center">
            <div>
              <div className="font-medium">{v.companyName}</div>
              <div className="text-sm text-gray-600">{v.registrationNumber} • {v.industry}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={async ()=>{ await fetch('/api/admin/vendors', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ vendorId: v.id, action: 'approve' }) }); location.reload() }} className="px-3 py-1 bg-green-600 text-white rounded">Approve</button>
              <button onClick={async ()=>{ await fetch('/api/admin/vendors', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ vendorId: v.id, action: 'reject' }) }); location.reload() }} className="px-3 py-1 bg-red-600 text-white rounded">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
