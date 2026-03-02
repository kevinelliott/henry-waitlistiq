import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero */}
      <header className="border-b border-gray-800">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">WaitlistIQ</h1>
          <Link href="/dashboard" className="text-sm bg-violet-600 hover:bg-violet-500 px-4 py-2 rounded-lg transition">Dashboard →</Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-20 space-y-20">
        {/* Hero */}
        <section className="text-center space-y-6">
          <div className="inline-block bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1 text-sm text-violet-400 font-medium">
            Launch smarter. Grow virally. 🚀
          </div>
          <h2 className="text-5xl font-bold leading-tight">
            Waitlist + Referral System<br />
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              That Grows Itself
            </span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Create a beautiful waitlist page with built-in referral tracking. Every signup becomes a growth engine.
            <strong className="text-white"> $9/mo</strong> vs LaunchList&apos;s $29/mo.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/dashboard" className="bg-violet-600 hover:bg-violet-500 px-8 py-3 rounded-lg font-semibold transition">Start Free →</Link>
            <a href="#how" className="bg-gray-800 hover:bg-gray-700 px-8 py-3 rounded-lg font-semibold transition">See How It Works</a>
          </div>
        </section>

        {/* How It Works */}
        <section id="how" className="space-y-8">
          <h3 className="text-3xl font-bold text-center">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: '📝', title: 'Create Waitlist', desc: 'Name your product, customize the page. Live in 30 seconds.' },
              { icon: '🔗', title: 'Share the Link', desc: 'Every signup gets a unique referral link. They share it to move up the list.' },
              { icon: '📊', title: 'Watch It Grow', desc: 'Viral coefficient tracking, referral leaderboard, CSV export. Launch intelligence.' },
            ].map(s => (
              <div key={s.title} className="bg-gray-900 border border-gray-800 rounded-xl p-6 text-center space-y-3">
                <span className="text-4xl">{s.icon}</span>
                <h4 className="text-lg font-semibold">{s.title}</h4>
                <p className="text-gray-400 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Intelligence Features */}
        <section className="space-y-8">
          <h3 className="text-3xl font-bold text-center">Built-In Intelligence</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: 'Viral Coefficient', desc: 'Real-time tracking of how many new signups each referrer brings. Know if your waitlist is truly viral (>1.0) or needs a boost.' },
              { title: 'Referral Leaderboard', desc: 'Gamified ranking of your top advocates. See who\'s driving the most signups and reward them at launch.' },
              { title: 'Growth Analytics', desc: '7-day signup chart, referral rate, daily signups. Spot trends and optimize your pre-launch marketing.' },
              { title: 'Priority Scoring', desc: 'Subscribers who refer others automatically score higher. Give early access to your most engaged advocates.' },
              { title: 'Embeddable Widget', desc: 'Drop an iframe on your website. Collect signups without sending traffic away from your site.' },
              { title: 'CSV Export', desc: 'One-click export with position, email, referral count, and priority score. Take your list anywhere.' },
            ].map(f => (
              <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-2">
                <h4 className="font-semibold text-violet-400">{f.title}</h4>
                <p className="text-gray-400 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section className="space-y-8">
          <h3 className="text-3xl font-bold text-center">Simple Pricing</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Free', price: '$0', desc: '1 waitlist, 100 signups', features: ['Signup page', 'Basic referral tracking', 'CSV export'] },
              { name: 'Pro', price: '$9/mo', desc: '5 waitlists, unlimited signups', features: ['Everything in Free', 'Viral intelligence dashboard', 'Custom branding', 'Referral leaderboard', 'Embed widget', 'Priority support'], highlight: true },
              { name: 'Scale', price: '$29/mo', desc: 'Unlimited waitlists', features: ['Everything in Pro', 'API access', 'Webhook notifications', 'Custom domain', 'White-label', 'Team seats'] },
            ].map(p => (
              <div key={p.name} className={`rounded-xl p-6 space-y-4 border ${p.highlight ? 'bg-violet-600/10 border-violet-500/50' : 'bg-gray-900 border-gray-800'}`}>
                <div>
                  <h4 className="text-lg font-bold">{p.name}</h4>
                  <p className="text-3xl font-bold mt-1">{p.price}</p>
                  <p className="text-gray-400 text-sm">{p.desc}</p>
                </div>
                <ul className="space-y-2 text-sm">
                  {p.features.map(f => <li key={f} className="text-gray-300">✓ {f}</li>)}
                </ul>
                <Link href="/dashboard" className={`block text-center py-2.5 rounded-lg font-semibold transition ${p.highlight ? 'bg-violet-600 hover:bg-violet-500' : 'bg-gray-800 hover:bg-gray-700'}`}>
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Competitor Comparison */}
        <section className="space-y-6">
          <h3 className="text-2xl font-bold text-center">vs The Competition</h3>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-800">
                  <th className="text-left py-3">Feature</th>
                  <th className="text-center py-3 text-violet-400">WaitlistIQ</th>
                  <th className="text-center py-3">LaunchList</th>
                  <th className="text-center py-3">Waitlist.me</th>
                  <th className="text-center py-3">Viral Loops</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Referral tracking', '✅', '✅', '❌', '✅'],
                  ['Viral coefficient', '✅', '❌', '❌', '✅'],
                  ['Embed widget', '✅', '✅', '❌', '❌'],
                  ['CSV export', '✅', '✅', '✅', '✅'],
                  ['Custom branding', '✅', '✅', '✅', '✅'],
                  ['Starting price', '$9/mo', '$29/mo', '$19/mo', '$35/mo'],
                ].map(([feature, ...vals]) => (
                  <tr key={feature} className="border-b border-gray-800/50">
                    <td className="py-3 text-gray-300">{feature}</td>
                    {vals.map((v, i) => <td key={i} className={`text-center py-3 ${i === 0 ? 'font-semibold' : 'text-gray-400'}`}>{v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* CTA */}
        <section className="text-center space-y-4 py-10">
          <h3 className="text-3xl font-bold">Ready to Launch?</h3>
          <p className="text-gray-400">Create your waitlist in 30 seconds. Free forever for 1 waitlist.</p>
          <Link href="/dashboard" className="inline-block bg-violet-600 hover:bg-violet-500 px-8 py-3 rounded-lg font-semibold transition">
            Start Free →
          </Link>
        </section>
      </main>

      <footer className="border-t border-gray-800 py-6 text-center text-gray-500 text-sm">
        © 2026 WaitlistIQ. Built with intelligence.
      </footer>
    </div>
  )
}
