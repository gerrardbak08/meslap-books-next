'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type TabType = 'all' | 'highlight' | 'bookmark' | 'memo'

interface RecItem {
  id: string
  type: 'highlight' | 'bookmark' | 'memo'
  text?: string
  quote?: string
  memo?: string
  artTitle?: string
  bookTitle?: string
  artId?: string
  bookSlug?: string
  color?: string
  date?: string
  artIdx?: number
  pageIdx?: number | null
}

export default function NotesClient() {
  const router = useRouter()
  const [tab, setTab]     = useState<TabType>('all')
  const [items, setItems] = useState<RecItem[]>([])

  useEffect(() => {
    const all: RecItem[] = []

    // 하이라이트
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith('meslap_marks_')) {
        try {
          const marks = JSON.parse(localStorage.getItem(k) || '[]')
          marks.forEach((m: { id: string; text: string; color: string; createdAt: string }) => {
            all.push({ id: m.id, type: 'highlight', text: m.text, color: m.color, date: m.createdAt, artId: k.replace('meslap_marks_', '') })
          })
        } catch (_) {}
      }
    }

    // 책갈피
    try {
      const bms = JSON.parse(localStorage.getItem('meslap_bookmarks') || '[]')
      bms.forEach((b: RecItem) => all.push({ ...b, type: 'bookmark' }))
    } catch (_) {}

    // 메모
    try {
      const notes = JSON.parse(localStorage.getItem('meslap_notes') || '[]')
      notes.forEach((n: RecItem) => all.push({ ...n, type: 'memo' }))
    } catch (_) {}

    all.sort((a, b) => ((b.date || '') > (a.date || '') ? 1 : -1))
    setItems(all)
  }, [])

  const filtered = tab === 'all' ? items : items.filter(i => i.type === tab)

  const DOT_COLORS: Record<string, string> = {
    yellow: '#FFE066', pink: '#FF8FA3', blue: '#74B9FF',
    bookmark: 'var(--gold)', memo: 'var(--ink3)', underline: 'var(--gold)',
  }

  const TABS: { key: TabType; label: string }[] = [
    { key: 'all',       label: '전체' },
    { key: 'highlight', label: '형광펜' },
    { key: 'bookmark',  label: '책갈피' },
    { key: 'memo',      label: '메모' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      {/* 상단바 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'calc(env(safe-area-inset-top) + 8px) 14px 8px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
        <button onClick={() => router.back()}
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>내 기록</span>
        <div style={{ width: 38 }} />
      </div>

      {/* 탭 */}
      <div style={{ display: 'flex', gap: 6, padding: '12px 16px 10px', borderBottom: '1px solid var(--line)', flexShrink: 0, overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{
              flexShrink: 0, padding: '7px 14px', borderRadius: 20,
              border: `1.5px solid ${tab === t.key ? 'var(--gold)' : 'var(--line)'}`,
              background: tab === t.key ? 'var(--gold-bg)' : 'var(--bg)',
              color: tab === t.key ? 'var(--gold)' : 'var(--ink3)',
              fontFamily: 'var(--sans)', fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
            }}>{t.label}</button>
        ))}
      </div>

      {/* 목록 */}
      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
        {filtered.length === 0 ? (
          <div style={{ padding: '56px 36px', textAlign: 'center', fontSize: 14, color: 'var(--ink3)', lineHeight: 1.8 }}>
            <span style={{ fontSize: 32, display: 'block', marginBottom: 10, opacity: .5 }}>📖</span>
            아직 기록이 없어요
          </div>
        ) : filtered.map(item => (
          <div key={item.id}
            onClick={() => {
              if (item.artId && item.bookSlug) router.push(`/books/${item.bookSlug}/read/${item.artId}`)
              else if (item.artId) router.push(`/shelf`)
            }}
            style={{ display: 'flex', gap: 10, padding: '13px 18px', borderBottom: '1px solid var(--line)', cursor: 'pointer', alignItems: 'flex-start' }}
          >
            <div style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, marginTop: 4, background: item.type === 'highlight' ? (DOT_COLORS[item.color || 'yellow'] || DOT_COLORS.yellow) : DOT_COLORS[item.type] }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              {item.text && <div style={{ fontFamily: 'var(--serif)', fontSize: 13.5, color: 'var(--ink)', lineHeight: 1.7, wordBreak: 'keep-all', marginBottom: 4 }}>{item.text}</div>}
              {item.quote && <div style={{ fontFamily: 'var(--serif)', fontSize: 13, fontStyle: 'italic', color: 'var(--ink)', lineHeight: 1.65 }}>"{item.quote}"</div>}
              {item.memo  && <div style={{ fontSize: 12.5, color: 'var(--ink2)', lineHeight: 1.5, marginTop: 3 }}>{item.memo}</div>}
              {item.artTitle && (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 5 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--gold)' }}>{item.artTitle?.replace(/<br>/g, ' ').slice(0, 30)}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
