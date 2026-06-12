'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { BookMeta, Chapter } from '@/types'

interface Props {
  meta: BookMeta
  chapters: Chapter[]
  readArtIds?: Set<string>
}

export default function ContentsClient({ meta, chapters, readArtIds = new Set() }: Props) {
  const router = useRouter()
  const [openCats, setOpenCats] = useState<Set<number>>(new Set([0]))

  const toggle = (i: number) => {
    setOpenCats(prev => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })
  }

  let seriesText = meta.series || ''
  if (meta.volume) seriesText = seriesText.replace(/ · .*/, '')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      {/* 상단바 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'calc(env(safe-area-inset-top) + 8px) 14px 8px', borderBottom: '1px solid var(--line)', flexShrink: 0, background: 'var(--bg)' }}>
        <button onClick={() => router.push(`/books/${meta.slug}`)}
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>목차</span>
        <div style={{ width: 38 }} />
      </div>

      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
        {/* 헤더 */}
        <div style={{ padding: '24px 24px 18px', borderBottom: '1px solid var(--line)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 7 }}>{seriesText}</div>
          <div style={{ fontFamily: 'var(--serif)', fontSize: 21, fontWeight: 700, color: 'var(--ink)', lineHeight: 1.4, wordBreak: 'keep-all' }}
            dangerouslySetInnerHTML={{ __html: meta.title }} />
        </div>

        {/* 챕터 아코디언 */}
        {chapters.map((ch, ci) => (
          <div key={ci} style={{ borderBottom: '1px solid var(--line)' }}>
            <div
              onClick={() => toggle(ci)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 22px 12px', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14, color: 'var(--gold)', fontWeight: 600 }}>{ch.cat}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--ink)' }}>{ch.catName}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--gold)', background: 'var(--gold-bg)', padding: '2px 9px', borderRadius: 20 }}>{ch.articles.length}편</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--ink3)" strokeWidth="1.6"
                  style={{ transform: openCats.has(ci) ? 'rotate(180deg)' : 'none', transition: 'transform .25s' }}>
                  <path d="M6 9l6 6 6-6"/>
                </svg>
              </div>
            </div>

            {openCats.has(ci) && (
              <div>
                {ch.articles.map((a, ai) => {
                  const isRead = readArtIds.has(a.id)
                  return (
                    <div
                      key={ai}
                      onClick={() => router.push(`/books/${meta.slug}/read/${a.id}`)}
                      style={{
                        padding: '11px 22px 11px 46px', display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between', cursor: 'pointer',
                        borderTop: '1px solid var(--line)',
                        transition: 'background .12s',
                      }}
                    >
                      <span style={{ fontSize: 13.5, color: isRead ? 'var(--gold)' : 'var(--ink2)', lineHeight: 1.45, flex: 1, wordBreak: 'keep-all', opacity: isRead ? .7 : 1 }}>
                        {isRead && <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--gold)', marginRight: 6 }}>✓</span>}
                        <span dangerouslySetInnerHTML={{ __html: a.title }} />
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
