'use client'
import React, { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function ResetPasswordPage() {
  const search = useSearchParams()
  const router = useRouter()
  const token = search.get('token') || ''
  const email = search.get('email') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [message, setMessage] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage('')
    if (!token || !email) {
      setMessage('Invalid reset link')
      return
    }
    if (password.length < 8) {
      setMessage('Password must be at least 8 characters')
      return
    }
    if (password !== confirm) {
      setMessage('Passwords do not match')
      return
    }

    const res = await fetch('/api/auth/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, token, password }) })
    const text = await res.text()
    if (!res.ok) {
      setMessage(text)
      return
    }
    setMessage('Password reset successful — redirecting to login...')
    setTimeout(() => router.push('/login'), 1500)
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h1 className="text-xl font-semibold mb-4">Reset your password</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm">New password</label>
          <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm">Confirm password</label>
          <input type="password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} className="mt-1 block w-full border rounded px-3 py-2" />
        </div>
        {message && <div className="text-sm text-gray-700">{message}</div>}
        <div>
          <button type="submit" className="bg-secondary text-white px-4 py-2 rounded">Reset password</button>
        </div>
      </form>
    </div>
  )
}
