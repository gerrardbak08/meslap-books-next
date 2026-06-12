'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { BookMeta } from '@/types'
import type { User } from '@supabase/supabase-js'
import { useReadProgress } from '@/hooks/useReadProgress'

// 모티프 SVG (books.config.json과 동일)
const MOTIFS: Record<string, string> = {
  dove:    `<path d="M3.5 9.5C8 7 11.5 8.5 13.5 11.8c1.3 2.1 3.4 3.2 6.5 2.8-1.6 2.6-4.6 3.7-7.3 2.6"/><path d="M13.5 11.8L11 18"/><path d="M6.2 8.2L4.3 6"/>`,
  lamp:    `<path d="M9.5 4.5h5"/><path d="M12 4.5V6.5"/><path d="M8.2 6.5h7.6l1 11.5H7.2z"/>`,
  flame:   `<path d="M12 3.5c2 3 4 4.6 4 8.1a4 4 0 0 1-8 0c0-1.6.6-2.9 1.7-4C10.2 8.2 11.2 6.2 12 3.5z"/>`,
  home:    `<path d="M4 11.2L12 5l8 6.2"/><path d="M6 10.2v8h12v-8"/>`,
  hands:   `<path d="M12 5.2C10.4 7.3 9.4 10.2 9.4 13.7c0 2 .9 3.4 2.6 4.3"/><path d="M12 5.2c1.6 2.1 2.6 5 2.6 8.5 0 2-.9 3.4-2.6 4.3"/>`,
  book:    `<path d="M12 6.4C9.8 5 6.8 5 4 6.2v11.6c2.8-1.2 5.8-1.2 8 .2"/><path d="M12 6.4C14.2 5 17.2 5 20 6.2v11.6c-2.8-1.2-5.8-1.2-8 .2"/>`,
  trinity: `<circle cx="12" cy="8" r="3.3"/><circle cx="8.6" cy="14" r="3.3"/><circle cx="15.4" cy="14" r="3.3"/>`,
  dust:    `<path d="M4.5 17.5c2.2-3.6 4.8-5.4 7.5-5.4s5.3 1.8 7.5 5.4"/>`,
  cross:   `<path d="M12 4v16"/><path d="M7 9.2h10"/>`,
  anchor:  `<circle cx="12" cy="5.4" r="1.9"/><path d="M12 7.3V18.5"/><path d="M8.8 10.2h6.4"/>`,
  fire:    `<path d="M12 5c1.5 2.1 2.3 3.6 2.3 5.5a2.3 2.3 0 0 1-4.6 0C9.7 8.6 10.5 7 12 5z"/>`,
  pillar:  `<path d="M6 6.5h12"/><path d="M8.8 6.5v12"/><path d="M12 6.5v12"/><path d="M15.2 6.5v12"/>`,
  star:    `<path d="M12 4l2.05 4.95 5.35.43-4.07 3.5 1.24 5.22L12 15.9l-4.57 2.7 1.24-5.22-4.07-3.5 5.35-.43z"/>`,
}

interface Props {
  catalog: BookMeta[]
  user: User | null
}

export default function ShelfClient({ catalog, user }: Props) {
  const router = useRouter()
  const [readArts, setReadArts] = useState<Set<string>>(new Set())
  const [streak, setStreak] = useState(0)

  useEffect(() => {
    try {
      const arts = JSON.parse(localStorage.getItem('meslap_read_arts') || '[]')
      setReadArts(new Set(arts))
      const s = JSON.parse(localStorage.getItem('meslap_streak') || '{}')
      setStreak(s.streak || 0)
    } catch (_) {}
  }, [])

  const userName = user
    ? ((user.user_metadata?.full_name || user.email?.split('@')[0]) ?? '독자')
    : '독자'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      {/* 상단바 */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: 'calc(env(safe-area-inset-top) + 8px) 14px 8px',
        borderBottom: '1px solid var(--line)', background: 'var(--bg)', flexShrink: 0,
      }}>
        <button onClick={() => router.push('/about')}
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>내 서재</span>
        <div style={{ display: 'flex' }}>
          <button onClick={() => router.push('/search')}
            style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </button>
          <button onClick={() => router.push('/notes')}
            style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
          </button>
          {user ? (
            <button onClick={() => router.push('/auth/signout')}
              style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
            </button>
          ) : (
            <button onClick={() => router.push('/auth')}
              style={{ padding: '6px 14px', border: '1.5px solid var(--gold)', borderRadius: 20, background: 'none', cursor: 'pointer', color: 'var(--gold)', fontSize: 12, fontWeight: 700 }}>
              로그인
            </button>
          )}
        </div>
      </div>

      {/* 서재 목록 */}
      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
        {/* 인사 + streak */}
        <div style={{ padding: '22px 24px 6px' }}>
          <span style={{ display: 'block', fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 700, color: 'var(--ink)' }}>
            {userName}님, 안녕하세요
          </span>
          <span style={{ display: 'block', fontSize: 12.5, color: 'var(--ink3)', marginTop: 5 }}>오늘도 말씀 앞에 머무는 시간 되시길</span>
          {streak >= 1 && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px', background: 'var(--gold-bg)', border: '1px solid var(--gold)', borderRadius: 20, fontSize: 11.5, fontWeight: 700, color: 'var(--gold)', marginTop: 6 }}>
              🔥 {streak}일 연속
            </span>
          )}
        </div>

        {/* 책 카드 목록 */}
        <div style={{ padding: '14px 20px 40px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          {catalog.map(book => {
            const grad = `linear-gradient(150deg, ${book.coverFrom || '#1A5C3A'}, ${book.coverTo || '#2D8A55'})`
            const motifSvg = book.coverMotif && MOTIFS[book.coverMotif]
              ? `<svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.11)" stroke-width="1.5" style="position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);width:58px;height:58px">${MOTIFS[book.coverMotif]}</svg>`
              : ''
            const plain = (book.title || '').replace(/<br>/g, ' ')

            return (
              <div
                key={book.slug}
                onClick={() => router.push(`/books/${book.slug}`)}
                style={{
                  display: 'flex', gap: 14, padding: 14,
                  border: '1px solid var(--line)', borderRadius: 14,
                  background: 'var(--bg)', cursor: 'pointer',
                  alignItems: 'center',
                  transition: 'transform .15s, border-color .15s',
                }}
              >
                {/* 표지 */}
                <div style={{
                  width: 62, height: 84, borderRadius: 8, flexShrink: 0,
                  background: grad,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative', boxShadow: '0 4px 12px rgba(0,0,0,.18)', overflow: 'hidden',
                }}>
                  {motifSvg && <div dangerouslySetInnerHTML={{ __html: motifSvg }} />}
                  <span style={{ fontFamily: 'var(--serif)', fontSize: 9, color: 'rgba(255,255,255,.92)', textAlign: 'center', lineHeight: 1.3, padding: '0 6px', fontWeight: 600, position: 'relative', zIndex: 1 }}>
                    {plain}
                  </span>
                </div>

                {/* 정보 */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 5 }}>
                    {(book.series || '').replace(/ · .*/, '')}
                  </div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 16, fontWeight: 700, color: 'var(--ink)', lineHeight: 1.4, wordBreak: 'keep-all', marginBottom: 4 }}>
                    {plain}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink3)', lineHeight: 1.45, wordBreak: 'keep-all' }}>
                    {book.subtitle}
                  </div>
                  {/* 무료 배지 */}
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    marginTop: 9, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                    color: '#1A5C3A', background: '#DDF0E4',
                  }}>
                    무료
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* 챌린지 버튼 */}
        <button onClick={() => router.push('/challenge')}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            width: 'calc(100% - 40px)', margin: '0 20px 16px',
            padding: '14px 16px',
            background: 'linear-gradient(135deg,var(--ink),#2e2a24)',
            border: 'none', borderRadius: 14, cursor: 'pointer', textAlign: 'left',
          }}>
          <span style={{ fontSize: 20 }}>🏆</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 14, fontWeight: 700, color: '#FBF8F2', marginBottom: 2 }}>독서 챌린지</div>
            <div style={{ fontSize: 11.5, color: 'rgba(251,248,242,.6)' }}>streak · 배지 · 진행 현황</div>
          </div>
          {streak >= 1 && <span style={{ fontSize: 18 }}>🔥{streak}</span>}
        </button>
      </div>
    </div>
  )
}
