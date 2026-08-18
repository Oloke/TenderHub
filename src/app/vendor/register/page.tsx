'use client'
import React, { useEffect, useState } from 'react'

type Draft = any

export default function VendorRegisterPage() {
  const [step, setStep] = useState(1)
  const [draft, setDraft] = useState<Draft>({})
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('vendorRegistrationDraft')
    if (saved) setDraft(JSON.parse(saved))
  }, [])

  useEffect(() => {
    localStorage.setItem('vendorRegistrationDraft', JSON.stringify(draft))
    // autosave to server
    const t = setTimeout(() => {
      fetch('/api/vendor/draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) })
    }, 1000)
    return () => clearTimeout(t)
  }, [draft])

  async function presign(file: File) {
    const res = await fetch('/api/uploads/presign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filename: file.name, contentType: file.type }) })
    if (!res.ok) throw new Error('Could not get presign')
    return res.json()
  }

  async function uploadFile(file: File) {
    setLoading(true)
    try {
      const presign = await presign(file)
      const formData = new FormData()
      // fields
      Object.entries(presign.fields).forEach(([k, v]: any) => formData.append(k, v))
      formData.append('Content-Type', file.type)
      formData.append('file', file)

      const upload = await fetch(presign.url, { method: 'POST', body: formData })
      if (!upload.ok) throw new Error('Upload failed')
      // confirm upload to server by adding to draft documents
      const doc = { filename: file.name, s3Key: presign.fields.key || presign.key }
      setDraft((d: any) => ({ ...d, documents: [...(d.documents || []), doc] }))
    } catch (err: any) {
      console.error(err)
      setMessage(err.message || 'Upload error')
    } finally {
      setLoading(false)
    }
  }

  async function submit() {
    setLoading(true)
    try {
      const res = await fetch('/api/vendor/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
      if (!res.ok) {
        const text = await res.text()
        setMessage(text)
        return
      }
      const data = await res.json()
      setMessage('Registration submitted — awaiting approval')
      localStorage.removeItem('vendorRegistrationDraft')
      setDraft({})
      setStep(1)
    } catch (err: any) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">
      <h1 className="text-xl font-semibold mb-4">Vendor Registration</h1>
      <div className="mb-4">
        <div className="text-sm text-gray-600">Step {step} of 5</div>
      </div>

      {step === 1 && (
        <div>
          <h2 className="font-medium">Account</h2>
          <div className="mt-2">
            <label className="block text-sm">Full name</label>
            <input value={draft.fullName||''} onChange={(e)=>setDraft({...draft, fullName:e.target.value})} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>
          <div className="mt-2">
            <label className="block text-sm">Email</label>
            <input value={draft.email||''} onChange={(e)=>setDraft({...draft, email:e.target.value})} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2 className="font-medium">Company Information</h2>
          <div className="mt-2">
            <label className="block text-sm">Company name</label>
            <input value={draft.companyName||''} onChange={(e)=>setDraft({...draft, companyName:e.target.value})} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>
          <div className="mt-2">
            <label className="block text-sm">Registration number</label>
            <input value={draft.registrationNumber||''} onChange={(e)=>setDraft({...draft, registrationNumber:e.target.value})} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h2 className="font-medium">Contact Information</h2>
          <div className="mt-2">
            <label className="block text-sm">Contact person</label>
            <input value={draft.contactPerson||''} onChange={(e)=>setDraft({...draft, contactPerson:e.target.value})} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>
          <div className="mt-2">
            <label className="block text-sm">Phone</label>
            <input value={draft.phone||''} onChange={(e)=>setDraft({...draft, phone:e.target.value})} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <h2 className="font-medium">Documents</h2>
          <div className="mt-2">
            <input type="file" onChange={(e)=>{ const f = e.target.files?.[0]; if (f) uploadFile(f) }} />
            <div className="mt-3">
              {(draft.documents||[]).map((d:any,i:number)=> (
                <div key={i} className="text-sm text-gray-700">{d.filename}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 5 && (
        <div>
          <h2 className="font-medium">Experience</h2>
          <div className="mt-2">
            <label className="block text-sm">Previous projects (short)</label>
            <textarea value={draft.experience||''} onChange={(e)=>setDraft({...draft, experience:e.target.value})} className="mt-1 block w-full border rounded px-3 py-2" />
          </div>
        </div>
      )}

      <div className="mt-6 flex justify-between">
        <div>
          {step > 1 && <button onClick={()=>setStep(s=>s-1)} className="px-3 py-2 border rounded mr-2">Back</button>}
          {step < 5 && <button onClick={()=>setStep(s=>s+1)} className="px-3 py-2 bg-secondary text-white rounded">Next</button>}
          {step === 5 && <button onClick={submit} className="px-3 py-2 bg-primary text-white rounded">Submit Registration</button>}
        </div>
        <div className="text-sm text-gray-600">{loading ? 'Saving...' : message}</div>
      </div>
    </div>
  )
}
