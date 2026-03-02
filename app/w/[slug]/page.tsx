'use client'
import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { generateReferralCode } from '@/lib/utils'

interface WaitlistData {
  id: string; name: string; slug: string; description: string;
  referral_enabled: boolean; custom_message: string; status: string;
}

export default function WaitlistSignupPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const slug = params.slug as string
  const ref = searchParams.get('ref')

  const [waitlist, setWaitlist] = useState<WaitlistData | null>(null)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [myReferralCode, setMyReferralCode] = useState('')
  const [position, setPosition] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    loadWaitlist()
  }, [slug])

  const loadWaitlist = async () => {
    const { data } = await supabase.from('waitlists').select('*').eq('slug', slug).eq('status', 'active').single()
    setWaitlist(data)

    // Track page view
    if (data) {
      await supabase.from('waitlist_views').insert({ waitlist_id: data.id, referrer_code: ref || null })
      const { count } = await supabase.from('subscribers').select('*', { count: 'exact', head: true }).eq('waitlist_id', data.id)
      setTotalCount(count || 0)
    }
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!waitlist) return
    setSubmitting(true)
    setError('')

    const referralCode = generateReferralCode()

    // Get current max position
    const { data: lastSub } = await supabase.from('subscribers')
      .select('position').eq('waitlist_id', waitlist.id)
      .order('position', { ascending: false }).limit(1).single()

    const newPosition = (lastSub?.position || 0) + 1

    // Find referrer if ref code provided
    let referrerId = null
    if (ref) {
      const { data: referrer } = await supabase.from('subscribers')
        .select('id').eq('referral_code', ref).single()
      if (referrer) referrerId = referrer.id
    }

    const { data: newSub, error: insertErr } = await supabase.from('subscribers').insert({
      waitlist_id: waitlist.id,
      email,
      name: name || null,
      referral_code: referralCode,
      referred_by: referrerId,
      position: newPosition,
      priority_score: 0,
    }).select().single()

    if (insertErr) {
      if (insertErr.message.includes('duplicate')) {
        setError('This email is already on the waitlist!')
      } else {
        setError(insertErr.message)
      }
      setSubmitting(false)
      return
    }

    if (referrerId && newSub) {
      const { error: rpcErr } = await supabase.rpc('increment_referral_count', { referrer_uuid: referrerId })
      if (rpcErr) {
        const { data } = await supabase.from('subscribers').select('referral_count').eq('id', referrerId).single()
        if (data) await supabase.from('subscribers').update({ referral_count: data.referral_count + 1, priority_score: (data as any).priority_score + 10 }).eq('id', referrerId)
      }
      await supabase.from('referral_events').insert({ waitlist_id: waitlist.id, referrer_id: referrerId, referred_id: newSub.id })
    }

    setMyReferralCode(referralCode)
    setPosition(newPosition)
    setSubmitted(true)
    setSubmitting(false)
  }

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/w/${slug}?ref=${myReferralCode}`
    : ''

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">Loading...</div>

  if (!waitlist) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
      <p className="text-gray-400">Waitlist not found or no longer active.</p>
    </div>
  )

  if (submitted) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-6xl">🎉</div>
        <h2 className="text-2xl font-bold text-white">You&apos;re #{position} on the list!</h2>
        <p className="text-gray-400">{waitlist.custom_message}</p>

        {waitlist.referral_enabled && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-3">
            <p className="text-sm font-semibold text-violet-400">🔗 Move up the list — share your link:</p>
            <div className="flex gap-2">
              <input readOnly value={shareUrl} className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white" />
              <button onClick={() => navigator.clipboard.writeText(shareUrl)}
                className="bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-lg text-sm font-medium transition text-white">Copy</button>
            </div>
            <div className="flex gap-2">
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`I just joined the waitlist for ${waitlist.name}! Get early access:`)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank" className="flex-1 bg-gray-800 hover:bg-gray-700 py-2 rounded-lg text-sm text-center transition">𝕏 Tweet</a>
              <a href={`mailto:?subject=${encodeURIComponent(`Check out ${waitlist.name}`)}&body=${encodeURIComponent(`I just joined the waitlist! Sign up here: ${shareUrl}`)}`}
                className="flex-1 bg-gray-800 hover:bg-gray-700 py-2 rounded-lg text-sm text-center transition">📧 Email</a>
            </div>
          </div>
        )}

        <p className="text-gray-500 text-xs">{totalCount + 1} people on the waitlist</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-white">{waitlist.name}</h1>
          {waitlist.description && <p className="text-gray-400">{waitlist.description}</p>}
          <p className="text-sm text-violet-400 font-medium">{totalCount} people already signed up</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4">
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <input type="text" placeholder="Name (optional)" value={name} onChange={e => setName(e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white" />
          <input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white" required />
          <button type="submit" disabled={submitting}
            className="w-full py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg font-semibold transition">
            {submitting ? 'Joining...' : 'Join the Waitlist'}
          </button>
          {ref && <p className="text-xs text-gray-500 text-center">Referred by a friend 💜</p>}
        </form>

        <p className="text-center text-gray-600 text-xs">Powered by <span className="text-violet-400">WaitlistIQ</span></p>
      </div>
    </div>
  )
}
