'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { generateReferralCode, generateSlug } from '@/lib/utils'
import type { User } from '@supabase/supabase-js'

interface Waitlist {
  id: string; name: string; slug: string; description: string; referral_enabled: boolean;
  custom_message: string; launch_date: string | null; status: string; created_at: string;
}
interface Subscriber {
  id: string; email: string; name: string; referral_code: string; referral_count: number;
  position: number; priority_score: number; created_at: string; referred_by: string | null;
}

export default function Dashboard({ user }: { user: User }) {
  const [waitlists, setWaitlists] = useState<Waitlist[]>([])
  const [selected, setSelected] = useState<Waitlist | null>(null)
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [tab, setTab] = useState<'overview' | 'subscribers' | 'leaderboard' | 'settings'>('overview')
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')

  useEffect(() => { loadWaitlists() }, [])
  useEffect(() => { if (selected) loadSubscribers(selected.id) }, [selected])

  const loadWaitlists = async () => {
    const { data } = await supabase.from('waitlists').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    if (data) { setWaitlists(data); if (!selected && data.length > 0) setSelected(data[0]) }
  }

  const loadSubscribers = async (waitlistId: string) => {
    const { data } = await supabase.from('subscribers').select('*').eq('waitlist_id', waitlistId).order('position', { ascending: true })
    if (data) setSubscribers(data)
  }

  const createWaitlist = async () => {
    if (!newName.trim()) return
    const slug = generateSlug(newName) + '-' + Math.random().toString(36).slice(2, 6)
    const { data, error } = await supabase.from('waitlists').insert({
      user_id: user.id, name: newName, slug, description: newDesc,
      referral_enabled: true, custom_message: "You're on the list! Share your link to move up."
    }).select().single()
    if (data) { setWaitlists([data, ...waitlists]); setSelected(data); setShowCreate(false); setNewName(''); setNewDesc('') }
    if (error) alert(error.message)
  }

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''
  const signupUrl = selected ? `${baseUrl}/w/${selected.slug}` : ''

  // Intelligence calculations
  const totalSubs = subscribers.length
  const today = new Date().toISOString().split('T')[0]
  const todaySubs = subscribers.filter(s => s.created_at.startsWith(today)).length
  const referredSubs = subscribers.filter(s => s.referred_by).length
  const viralCoeff = totalSubs > 0 ? (referredSubs / totalSubs).toFixed(2) : '0'
  const topReferrers = [...subscribers].sort((a, b) => b.referral_count - a.referral_count).slice(0, 10)
  const avgReferrals = totalSubs > 0 ? (referredSubs / Math.max(1, subscribers.filter(s => s.referral_count > 0).length)).toFixed(1) : '0'

  // Growth chart data (last 7 days)
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    const key = d.toISOString().split('T')[0]
    return { date: key, count: subscribers.filter(s => s.created_at.startsWith(key)).length }
  })

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">WaitlistIQ</h1>
          <select value={selected?.id || ''} onChange={e => setSelected(waitlists.find(w => w.id === e.target.value) || null)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm">
            {waitlists.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <button onClick={() => setShowCreate(true)} className="text-sm bg-violet-600 hover:bg-violet-500 px-3 py-1.5 rounded-lg transition">+ New</button>
        </div>
        <button onClick={() => supabase.auth.signOut()} className="text-gray-400 hover:text-white text-sm">Sign Out</button>
      </header>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowCreate(false)}>
          <div className="bg-gray-900 p-6 rounded-2xl w-full max-w-md border border-gray-800 space-y-4" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold">Create Waitlist</h3>
            <input placeholder="Product name" value={newName} onChange={e => setNewName(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white" />
            <textarea placeholder="Description (optional)" value={newDesc} onChange={e => setNewDesc(e.target.value)}
              className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white h-24 resize-none" />
            <div className="flex gap-3">
              <button onClick={createWaitlist} className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-500 rounded-lg font-semibold transition">Create</button>
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 bg-gray-800 hover:bg-gray-700 rounded-lg transition">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {!selected ? (
        <div className="flex flex-col items-center justify-center h-96 text-gray-400">
          <p className="text-lg mb-4">No waitlists yet</p>
          <button onClick={() => setShowCreate(true)} className="bg-violet-600 hover:bg-violet-500 px-6 py-3 rounded-lg font-semibold text-white transition">Create Your First Waitlist</button>
        </div>
      ) : (
        <>
          {/* Tabs */}
          <div className="border-b border-gray-800 px-6 flex gap-1">
            {(['overview', 'subscribers', 'leaderboard', 'settings'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition ${tab === t ? 'border-violet-500 text-white' : 'border-transparent text-gray-400 hover:text-white'}`}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <div className="p-6 max-w-6xl mx-auto">
            {/* Overview Tab */}
            {tab === 'overview' && (
              <div className="space-y-6">
                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Signups', value: totalSubs, color: 'text-violet-400' },
                    { label: 'Today', value: todaySubs, color: 'text-green-400' },
                    { label: 'Via Referral', value: referredSubs, color: 'text-fuchsia-400' },
                    { label: 'Viral Coefficient', value: viralCoeff, color: 'text-amber-400' },
                  ].map(s => (
                    <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                      <p className="text-gray-400 text-xs">{s.label}</p>
                      <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                    </div>
                  ))}
                </div>

                {/* Share Link */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <p className="text-sm text-gray-400 mb-2">Share this signup link:</p>
                  <div className="flex gap-2">
                    <input readOnly value={signupUrl} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-sm text-white" />
                    <button onClick={() => navigator.clipboard.writeText(signupUrl)} className="bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-lg text-sm font-medium transition">Copy</button>
                  </div>
                </div>

                {/* Growth Chart */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <p className="text-sm text-gray-400 mb-3">Last 7 Days</p>
                  <div className="flex items-end gap-2 h-32">
                    {last7.map(d => {
                      const max = Math.max(...last7.map(x => x.count), 1)
                      const h = (d.count / max) * 100
                      return (
                        <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                          <span className="text-xs text-gray-400">{d.count}</span>
                          <div className="w-full bg-violet-600/80 rounded-t" style={{ height: `${Math.max(h, 4)}%` }} />
                          <span className="text-[10px] text-gray-500">{d.date.slice(5)}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Intelligence */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
                  <p className="text-sm font-semibold text-white">📊 Viral Intelligence</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-400">Viral Coefficient</p>
                      <p className={`text-lg font-bold ${parseFloat(viralCoeff) >= 1 ? 'text-green-400' : parseFloat(viralCoeff) >= 0.5 ? 'text-amber-400' : 'text-red-400'}`}>
                        {viralCoeff} {parseFloat(viralCoeff) >= 1 ? '🚀 Viral!' : parseFloat(viralCoeff) >= 0.5 ? '📈 Growing' : '📉 Needs boost'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400">Avg Referrals per Referrer</p>
                      <p className="text-lg font-bold text-violet-400">{avgReferrals}</p>
                    </div>
                    <div>
                      <p className="text-gray-400">Referral Rate</p>
                      <p className="text-lg font-bold text-fuchsia-400">{totalSubs > 0 ? ((referredSubs / totalSubs) * 100).toFixed(1) : 0}%</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Subscribers Tab */}
            {tab === 'subscribers' && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-800/50">
                    <tr>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">#</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Email</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Name</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Referrals</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Score</th>
                      <th className="text-left px-4 py-3 text-gray-400 font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscribers.map(s => (
                      <tr key={s.id} className="border-t border-gray-800 hover:bg-gray-800/30">
                        <td className="px-4 py-3 text-gray-400">{s.position}</td>
                        <td className="px-4 py-3">{s.email}</td>
                        <td className="px-4 py-3 text-gray-300">{s.name || '—'}</td>
                        <td className="px-4 py-3">
                          <span className={`font-semibold ${s.referral_count > 0 ? 'text-green-400' : 'text-gray-500'}`}>{s.referral_count}</span>
                        </td>
                        <td className="px-4 py-3 text-violet-400 font-mono">{s.priority_score.toFixed(0)}</td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{new Date(s.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {subscribers.length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No subscribers yet. Share your waitlist link!</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Leaderboard Tab */}
            {tab === 'leaderboard' && (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">Top referrers by number of successful referrals</p>
                <div className="space-y-2">
                  {topReferrers.map((s, i) => (
                    <div key={s.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className={`text-2xl font-bold ${i === 0 ? 'text-amber-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-500'}`}>
                          #{i + 1}
                        </span>
                        <div>
                          <p className="font-medium">{s.name || s.email}</p>
                          <p className="text-xs text-gray-500">{s.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold text-green-400">{s.referral_count}</p>
                        <p className="text-xs text-gray-500">referrals</p>
                      </div>
                    </div>
                  ))}
                  {topReferrers.length === 0 && <p className="text-gray-500 text-center py-8">No referrals yet</p>}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {tab === 'settings' && (
              <div className="max-w-lg space-y-4">
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
                  <p className="font-semibold">Waitlist Settings</p>
                  <div>
                    <label className="text-xs text-gray-400">Status</label>
                    <select value={selected.status}
                      onChange={async e => {
                        await supabase.from('waitlists').update({ status: e.target.value }).eq('id', selected.id)
                        loadWaitlists()
                      }}
                      className="w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm">
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="launched">Launched</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400">Custom Thank You Message</label>
                    <textarea defaultValue={selected.custom_message}
                      onBlur={async e => {
                        await supabase.from('waitlists').update({ custom_message: e.target.value }).eq('id', selected.id)
                      }}
                      className="w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm h-20 resize-none" />
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" checked={selected.referral_enabled}
                      onChange={async e => {
                        await supabase.from('waitlists').update({ referral_enabled: e.target.checked }).eq('id', selected.id)
                        loadWaitlists()
                      }} />
                    <label className="text-sm text-gray-300">Enable referral tracking</label>
                  </div>
                </div>

                {/* Embed Widget Code */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2">
                  <p className="font-semibold">Embed Widget</p>
                  <p className="text-xs text-gray-400">Add this to your website to embed the signup form:</p>
                  <pre className="bg-gray-800 p-3 rounded-lg text-xs text-green-400 overflow-x-auto">
{`<iframe src="${signupUrl}" 
  width="100%" height="500" 
  frameborder="0"></iframe>`}
                  </pre>
                </div>

                {/* Export */}
                <button onClick={() => {
                  const csv = ['Position,Email,Name,Referrals,Score,Joined',
                    ...subscribers.map(s => `${s.position},${s.email},${s.name || ''},${s.referral_count},${s.priority_score},${s.created_at}`)
                  ].join('\n')
                  const blob = new Blob([csv], { type: 'text/csv' })
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement('a'); a.href = url; a.download = `${selected.slug}-subscribers.csv`; a.click()
                }} className="w-full bg-gray-800 hover:bg-gray-700 py-3 rounded-xl text-sm font-medium transition">
                  📥 Export Subscribers (CSV)
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
