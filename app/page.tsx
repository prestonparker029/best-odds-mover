'use client';
import { useEffect, useState } from 'react';
type Pick = { ticker: string; rationale: string; risks: string; invalidate: string; createdAt: string };

export default function Home() {
  const [picks, setPicks] = useState<Pick[]>([]);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/latest.json').catch(()=>null);
      if (!res?.ok) return;
      const data = await res.json();
      setPicks(data.picks || []);
    })();
  }, []);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch('/api/subscribe', { method:'POST', body: JSON.stringify({ email }) });
    const data = await r.json();
    setMsg(data.ok ? "You're in! You'll get the weekly email." : (data.error || 'Error'));
  }

  async function runNow() {
    const r = await fetch('/api/scan', { method:'POST' });
    if (r.ok) {
      setMsg('Scan complete. Refreshing picks...');
      setTimeout(()=>location.reload(), 800);
    } else setMsg('Scan failed.');
  }

  return (
    <main style={{ maxWidth: 900, margin: '40px auto', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}>
      <h1>Best Odds Weekly +10% Movers</h1>
      <p style={{ color:'#555' }}>Quant-ish screen for liquid U.S. stocks with a higher chance of a ~10% weekly move.</p>

      <section style={{ margin: '24px 0' }}>
        <form onSubmit={subscribe} style={{ display:'flex', gap:8 }}>
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="your@email"
                 style={{ flex:1, padding:10, border:'1px solid #ddd', borderRadius:6 }} />
          <button type="submit" style={{ padding:'10px 14px', borderRadius:6, border:'1px solid #222', background:'#222', color:'#fff' }}>
            Subscribe
          </button>
          <button type="button" onClick={runNow} title="Manual run"
                  style={{ padding:'10px 14px', borderRadius:6, border:'1px solid #999', background:'#fff' }}>
            Run now
          </button>
        </form>
        {msg && <p style={{ marginTop:8 }}>{msg}</p>}
      </section>

      <h2>Latest Picks</h2>
      <div style={{ border:'1px solid #eee', borderRadius:8, overflow:'hidden' }}>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              <th align='left' style={{padding:12, borderBottom:'2px solid #000'}}>Ticker</th>
              <th align='left' style={{padding:12, borderBottom:'2px solid #000'}}>Why</th>
              <th align='left' style={{padding:12, borderBottom:'2px solid #000'}}>Risks</th>
              <th align='left' style={{padding:12, borderBottom:'2px solid #000'}}>Invalidation</th>
            </tr>
          </thead>
          <tbody>
          {picks.length === 0 && <tr><td colSpan={4} style={{padding:16,color:'#777'}}>No picks yet. Click “Run now”.</td></tr>}
          {picks.map((p, i) => (
            <tr key={i} style={{ borderBottom:'1px solid #eee' }}>
              <td style={{ padding:12, fontWeight:600 }}>{p.ticker}</td>
              <td style={{ padding:12 }}>{p.rationale}</td>
              <td style={{ padding:12 }}>{p.risks}</td>
              <td style={{ padding:12 }}>{p.invalidate}</td>
            </tr>
          ))}
          </tbody>
        </table>
      </div>

      <p style={{ marginTop:16, color:'#777', fontSize:12 }}>
        Educational only. Not investment advice. Markets are risky—do your own research.
      </p>
    </main>
  );
}
