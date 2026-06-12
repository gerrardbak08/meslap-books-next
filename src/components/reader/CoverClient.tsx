'use client'
import { useRouter } from 'next/navigation'
import type { BookMeta } from '@/types'

// 모티프 SVG
const MOTIFS: Record<string, string> = {
  dove:    `<path d="M3.5 9.5C8 7 11.5 8.5 13.5 11.8c1.3 2.1 3.4 3.2 6.5 2.8-1.6 2.6-4.6 3.7-7.3 2.6"/><path d="M13.5 11.8L11 18"/><path d="M6.2 8.2L4.3 6"/>`,
  lamp:    `<path d="M9.5 4.5h5"/><path d="M12 4.5V6.5"/><path d="M8.2 6.5h7.6l1 11.5H7.2z"/><path d="M12 9.2c1.4 1.4 1.4 3 0 4.3-1.4-1-1.4-2.9 0-4.3z"/>`,
  flame:   `<path d="M12 3.5c2 3 4 4.6 4 8.1a4 4 0 0 1-8 0c0-1.6.6-2.9 1.7-4C10.2 8.2 11.2 6.2 12 3.5z"/><path d="M12 11.2c1 1 1.1 2.1.3 3.1a1.7 1.7 0 0 1-2.5-.9c0-.8.5-1.5 1.2-2z"/>`,
  home:    `<path d="M4 11.2L12 5l8 6.2"/><path d="M6 10.2v8h12v-8"/><path d="M12 17.4l-1.8-1.8c-.8-.8-.2-2.1.9-2.1.5 0 .9.4.9.4s.4-.4.9-.4c1.1 0 1.7 1.3.9 2.1z"/>`,
  hands:   `<path d="M12 5.2C10.4 7.3 9.4 10.2 9.4 13.7c0 2 .9 3.4 2.6 4.3"/><path d="M12 5.2c1.6 2.1 2.6 5 2.6 8.5 0 2-.9 3.4-2.6 4.3"/><path d="M8.8 18h6.4"/>`,
  book:    `<path d="M12 6.4C9.8 5 6.8 5 4 6.2v11.6c2.8-1.2 5.8-1.2 8 .2"/><path d="M12 6.4C14.2 5 17.2 5 20 6.2v11.6c-2.8-1.2-5.8-1.2-8 .2"/><path d="M12 6.4v11.6"/>`,
  trinity: `<circle cx="12" cy="8" r="3.3"/><circle cx="8.6" cy="14" r="3.3"/><circle cx="15.4" cy="14" r="3.3"/>`,
  dust:    `<path d="M4.5 17.5c2.2-3.6 4.8-5.4 7.5-5.4s5.3 1.8 7.5 5.4"/><circle cx="9" cy="9" r=".7" fill="currentColor" stroke="none"/><circle cx="12.6" cy="6.8" r=".7" fill="currentColor" stroke="none"/><circle cx="15.8" cy="9.4" r=".7" fill="currentColor" stroke="none"/>`,
  cross:   `<path d="M12 4v16"/><path d="M7 9.2h10"/>`,
  anchor:  `<circle cx="12" cy="5.4" r="1.9"/><path d="M12 7.3V18.5"/><path d="M8.8 10.2h6.4"/><path d="M5 13.8c0 3.2 3.1 5.2 7 5.2s7-2 7-5.2"/>`,
  fire:    `<path d="M12 5c1.5 2.1 2.3 3.6 2.3 5.5a2.3 2.3 0 0 1-4.6 0C9.7 8.6 10.5 7 12 5z"/><path d="M7.6 9.4c.9 1.2 1.3 2.1 1.3 3.2a1.6 1.6 0 0 1-3.2 0c0-1.1.9-2.2 1.9-3.2z"/><path d="M16.4 9.4c-.9 1.2-1.3 2.1-1.3 3.2a1.6 1.6 0 0 0 3.2 0c0-1.1-.9-2.2-1.9-3.2z"/>`,
  pillar:  `<path d="M6 6.5h12"/><path d="M7.2 6.5l1-2h7.6l1 2"/><path d="M6 18.5h12"/><path d="M8.8 6.5v12"/><path d="M12 6.5v12"/><path d="M15.2 6.5v12"/>`,
  star:    `<path d="M12 4l2.05 4.95 5.35.43-4.07 3.5 1.24 5.22L12 15.9l-4.57 2.7 1.24-5.22-4.07-3.5 5.35-.43z"/>`,
}

function motifSVG(key: string | undefined, size = 48, opacity = 1) {
  if (!key || !MOTIFS[key]) return null
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ opacity }}>
      <g dangerouslySetInnerHTML={{ __html: MOTIFS[key] }} />
    </svg>
  )
}

export default function CoverClient({ meta }: { meta: BookMeta }) {
  const router = useRouter()

  const jkGold = '#EBCF96'
  const jkInk  = '#FBF6EC'
  const jkInk2 = 'rgba(251,246,236,.80)'
  const jkInk3 = 'rgba(251,246,236,.55)'
  const jkLine = 'rgba(235,207,150,.5)'

  const bgStyle = meta.coverFrom && meta.coverTo
    ? `linear-gradient(170deg, ${meta.coverFrom} 0%, ${meta.coverTo} 100%)`
    : 'linear-gradient(170deg, #2A3A30 0%, #1C2620 100%)'

  let seriesText = meta.series || ''
  if (meta.volume) seriesText = seriesText.replace(/\s*·\s*제?\s*\d+\s*권.*$/, '').trim()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100dvh', background: bgStyle, position: 'relative', overflow: 'hidden' }}>
      {/* 질감 오버레이 */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,.022) 0 1px, transparent 1px 4px), repeating-linear-gradient(-45deg, rgba(0,0,0,.022) 0 1px, transparent 1px 4px)',
      }} />

      {/* 워터마크 */}
      <div style={{ position: 'absolute', top: '48%', left: '50%', transform: 'translate(-50%,-50%)', pointerEvents: 'none', color: jkGold, opacity: .075 }}>
        {motifSVG(meta.coverMotif, 228)}
      </div>

      {/* 재킷 프레임 */}
      <div style={{ position: 'absolute', inset: 14, border: `1px solid ${jkLine}`, pointerEvents: 'none', zIndex: 3 }}>
        <div style={{ position: 'absolute', inset: 4, border: 'rgba(235,207,150,.26) 1px solid' }} />
        {['tl','tr','bl','br'].map(pos => (
          <div key={pos} style={{
            position: 'absolute', width: 3, height: 3, borderRadius: '50%', background: jkGold, opacity: .7,
            ...(pos === 'tl' ? { top: 1, left: 1 } : pos === 'tr' ? { top: 1, right: 1 } : pos === 'bl' ? { bottom: 1, left: 1 } : { bottom: 1, right: 1 }),
          }} />
        ))}
      </div>

      {/* 엠블럼 */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, paddingTop: 'calc(env(safe-area-inset-top) + 52px)', paddingLeft: 38, paddingRight: 38 }}>
        <div style={{ width: 25, height: 25, border: `1px solid ${jkLine}`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--serif)', fontSize: 12.5, fontWeight: 700, color: jkGold, flexShrink: 0 }}>M</div>
        <span style={{ fontSize: 9.5, fontWeight: 700, letterSpacing: '.3em', textTransform: 'uppercase', color: jkInk3, paddingLeft: '.3em' }}>MESLAPBOOKS</span>
      </div>

      {/* 표지 상단 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px 38px 28px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div style={{ color: jkGold, marginBottom: 26, lineHeight: 0 }}>
          {motifSVG(meta.coverMotif, 48)}
        </div>
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.26em', textTransform: 'uppercase', color: jkGold, marginBottom: 14 }}>{seriesText}</div>
        {meta.volume && (
          <div style={{ fontFamily: 'var(--serif)', fontSize: 12.5, fontWeight: 400, letterSpacing: '.32em', color: jkInk2, marginBottom: 20 }}>{meta.volume}</div>
        )}
        <h1 style={{ fontFamily: 'var(--serif)', fontSize: 31, fontWeight: 700, lineHeight: 1.52, color: jkInk, marginBottom: 4, wordBreak: 'keep-all', letterSpacing: '-.01em' }}
          dangerouslySetInnerHTML={{ __html: meta.title }} />
        <div style={{ width: 34, height: 1, background: jkLine, margin: '18px 0 22px', position: 'relative' }} />
        <p style={{ fontFamily: 'var(--serif)', fontSize: 13.5, fontWeight: 300, fontStyle: 'italic', color: jkInk2, lineHeight: 1.8 }}>{meta.subtitle}</p>
      </div>

      {/* 표지 하단 */}
      <div style={{ padding: '0 36px 52px', textAlign: 'center', position: 'relative', zIndex: 2, paddingBottom: 'calc(env(safe-area-inset-bottom) + 52px)' }}>
        <div style={{ fontFamily: 'var(--serif)', fontSize: 14, fontWeight: 600, color: jkInk, marginBottom: 3, letterSpacing: '.04em' }}>{meta.author}</div>
        <div style={{ fontSize: 11.5, color: jkInk3, marginBottom: 26, letterSpacing: '.06em' }}>{meta.church}</div>
        <button onClick={() => router.push(`/books/${meta.slug}/read/first`)}
          style={{ display: 'block', width: '100%', padding: 17, background: jkInk, color: '#2B2722', border: 'none', borderRadius: 14, fontFamily: 'var(--sans)', fontSize: 15, fontWeight: 600, cursor: 'pointer', marginBottom: 8 }}>
          읽기 시작하기
        </button>
        <button onClick={() => router.push(`/books/${meta.slug}/contents`)}
          style={{ display: 'block', width: '100%', padding: 12, background: 'none', border: 'none', color: jkInk2, fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 500, cursor: 'pointer', marginBottom: 4 }}>
          목차 보기
        </button>
        <button onClick={() => router.push('/shelf')}
          style={{ display: 'block', width: '100%', padding: 12, background: 'none', border: 'none', color: jkInk3, fontFamily: 'var(--sans)', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}>
          ← 서재로
        </button>
      </div>
    </div>
  )
}
