'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

const BADGES = [
  { id: 'first_read',  icon: '📖', name: '첫 독서',      cond: (d: D) => d.totalDays >= 1 },
  { id: 'streak_3',    icon: '🔥', name: '3일 연속',      cond: (d: D) => d.streak >= 3 },
  { id: 'streak_7',    icon: '⚡', name: '7일 연속',      cond: (d: D) => d.streak >= 7 },
  { id: 'streak_30',   icon: '🏆', name: '30일 연속',     cond: (d: D) => d.streak >= 30 },
  { id: 'hl_10',       icon: '🖊️', name: '하이라이트10',  cond: (d: D) => d.hlCount >= 10 },
  { id: 'hl_50',       icon: '💛', name: '하이라이트50',  cond: (d: D) => d.hlCount >= 50 },
  { id: 'memo_5',      icon: '📝', name: '메모 5개',       cond: (d: D) => d.memoCount >= 5 },
  { id: 'bmk_10',      icon: '🔖', name: '책갈피 10',      cond: (d: D) => d.bmkCount >= 10 },
]

interface D {
  streak: number; best: number; totalDays: number
  hlCount: number; memoCount: number; bmkCount: number; totalSec: number
}

function getReadTimeStr(sec: number) {
  if (!sec) return '0분'
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60)
  return h > 0 ? `${h}시간 ${m}분` : `${m}분`
}

export default function ChallengeClient() {
  const router = useRouter()
  const [d, setD] = useState<D>({ streak: 0, best: 0, totalDays: 0, hlCount: 0, memoCount: 0, bmkCount: 0, totalSec: 0 })

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('meslap_streak') || '{}')
      let hlCount = 0
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i)
        if (k?.startsWith('meslap_marks_')) hlCount += JSON.parse(localStorage.getItem(k) || '[]').length
      }
      const memoCount = JSON.parse(localStorage.getItem('meslap_notes') || '[]').length
      const bmkCount  = JSON.parse(localStorage.getItem('meslap_bookmarks') || '[]').length
      const totalSec  = JSON.parse(localStorage.getItem('meslap_readtime') || '{}').totalSec || 0
      setD({ streak: s.streak || 0, best: s.best || 0, totalDays: s.totalDays || 0, hlCount, memoCount, bmkCount, totalSec })
    } catch (_) {}
  }, [])

  // 최근 7일
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(Date.now() - (6 - i) * 86400000)
    return { label: `${dt.getMonth() + 1}/${dt.getDate()}`, done: i >= 7 - Math.min(d.streak, 7), today: i === 6 }
  })

  const challenges = [
    { title: '로마서 8장 완독',   desc: '10편 지침 모두 읽기',      total: 10, done: Math.min(d.totalDays, 10) },
    { title: '30일 말씀 묵상',    desc: '30일 연속 독서 달성',       total: 30, done: d.streak },
    { title: '하이라이터 마스터', desc: '형광펜 50개 달성',           total: 50, done: d.hlCount },
    { title: '메모의 습관',       desc: '묵상 메모 20개 남기기',      total: 20, done: d.memoCount },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      {/* 상단바 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'calc(env(safe-area-inset-top) + 8px) 14px 8px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
        <button onClick={() => router.push('/shelf')}
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>독서 챌린지</span>
        <div style={{ width: 38 }} />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
        {/* Streak */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 14 }}>연속 독서 Streak</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 52, fontWeight: 700, color: 'var(--gold)', lineHeight: 1, flexShrink: 0 }}>{d.streak}</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)', marginBottom: 3 }}>일 연속 🔥</div>
              <div style={{ fontSize: 12, color: 'var(--ink3)' }}>최고 {d.best}일 · 총 {d.totalDays}일 · 누적 {getReadTimeStr(d.totalSec)}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {last7.map((x, i) => (
              <div key={i} style={{
                width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexDirection: 'column', fontSize: 10, fontWeight: 600,
                background: x.today ? 'var(--gold)' : x.done ? 'var(--gold-bg)' : 'var(--bg2)',
                border: `1.5px solid ${x.today || x.done ? 'var(--gold)' : 'var(--line)'}`,
                color: x.today ? '#fff' : x.done ? 'var(--gold)' : 'var(--ink3)',
              }}>{x.label}</div>
            ))}
          </div>
        </div>

        {/* 배지 */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 14 }}>획득한 배지</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
            {BADGES.map(b => {
              const earned = b.cond(d)
              return (
                <div key={b.id} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                  padding: '12px 6px', borderRadius: 12,
                  background: earned ? 'var(--gold-bg)' : 'var(--bg2)',
                  border: `1.5px solid ${earned ? 'var(--gold)' : 'var(--line)'}`,
                }}>
                  <div style={{ fontSize: 26, lineHeight: 1 }}>{b.icon}</div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: earned ? 'var(--gold)' : 'var(--ink3)', textAlign: 'center', wordBreak: 'keep-all', lineHeight: 1.3 }}>{b.name}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 챌린지 */}
        <div style={{ padding: '18px 20px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 14 }}>진행 중인 챌린지</div>
          {challenges.map((c, i) => {
            const pct = Math.min(100, Math.round(c.done / c.total * 100))
            return (
              <div key={i} style={{ background: 'linear-gradient(135deg,var(--ink),#2e2a24)', borderRadius: 12, padding: 16, marginBottom: 10 }}>
                <div style={{ fontFamily: 'var(--serif)', fontSize: 14, fontWeight: 700, color: '#FBF8F2', marginBottom: 4 }}>{c.title}</div>
                <div style={{ fontSize: 12, color: 'rgba(251,248,242,.65)', lineHeight: 1.5, marginBottom: 12 }}>{c.desc}</div>
                <div style={{ height: 6, background: 'rgba(255,255,255,.2)', borderRadius: 3, overflow: 'hidden', marginBottom: 5 }}>
                  <div style={{ height: '100%', background: 'var(--gold)', borderRadius: 3, width: `${pct}%`, transition: 'width .6s' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'rgba(251,248,242,.6)' }}>
                  <span>{c.done}/{c.total}</span><span>{pct}%</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
