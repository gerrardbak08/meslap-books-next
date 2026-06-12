'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { BookMeta } from '@/types'

interface SearchResult {
  slug: string
  artId: string
  artIdx: number
  catName: string
  title: string
  snippet: string
  titleMatch: boolean
}

interface Props {
  catalog: BookMeta[]
}

function stripTags(s: string) { return s.replace(/<[^>]+>/g, '') }
function makeSnippet(text: string, kw: string, len = 80) {
  const kl = kw.toLowerCase(), tl = text.toLowerCase()
  const pos = tl.indexOf(kl)
  if (pos < 0) return text.slice(0, len) + (text.length > len ? '…' : '')
  const s = Math.max(0, pos - 30), e = Math.min(text.length, pos + kw.length + 50)
  let snip = (s > 0 ? '…' : '') + text.slice(s, e) + (e < text.length ? '…' : '')
  snip = snip.replace(new RegExp(kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark style="background:rgba(255,224,102,.55);color:var(--ink);border-radius:2px;padding:0 1px">${m}</mark>`)
  return snip
}

export default function SearchClient({ catalog }: Props) {
  const router  = useRouter()
  const [query, setQuery]     = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [allData, setAllData] = useState<{ slug: string; articles: { id: string; catName: string; title: string; blocks: { c: string }[] }[] }[]>([])
  const timer = useRef<ReturnType<typeof setTimeout>>()

  // 책 데이터 로드 (클라이언트에서 fetch)
  useEffect(() => {
    const load = async () => {
      const loaded = await Promise.all(
        catalog.map(async b => {
          try {
            const res  = await fetch(`/api/books/${b.slug}/articles`)
            const data = await res.json()
            return { slug: b.slug, articles: data }
          } catch { return { slug: b.slug, articles: [] } }
        })
      )
      setAllData(loaded)
    }
    load()
  }, [catalog])

  const doSearch = useCallback((q: string) => {
    if (!q.trim()) { setResults([]); return }
    const ql = q.toLowerCase()
    const found: SearchResult[] = []
    for (const book of allData) {
      book.articles.forEach((a, idx) => {
        const titlePlain = stripTags(a.title)
        const bodyText   = a.blocks.map((b: { c: string }) => stripTags(b.c)).join(' ')
        if ((titlePlain + ' ' + bodyText).toLowerCase().includes(ql)) {
          found.push({
            slug: book.slug, artId: a.id, artIdx: idx,
            catName: a.catName || '',
            title: titlePlain,
            snippet: makeSnippet(bodyText, q),
            titleMatch: titlePlain.toLowerCase().includes(ql),
          })
        }
      })
    }
    found.sort((a, b) => Number(b.titleMatch) - Number(a.titleMatch))
    setResults(found)
  }, [allData])

  const handleInput = (v: string) => {
    setQuery(v)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => doSearch(v), 220)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      {/* 상단바 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'calc(env(safe-area-inset-top) + 8px) 14px 8px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
        <button onClick={() => router.back()}
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>검색</span>
        <div style={{ width: 38 }} />
      </div>

      {/* 검색창 */}
      <div style={{ padding: '10px 14px', borderBottom: '1px solid var(--line)', flexShrink: 0 }}>
        <input
          autoFocus
          type="search"
          value={query}
          onChange={e => handleInput(e.target.value)}
          placeholder="제목, 본문 키워드 검색…"
          style={{
            width: '100%', padding: '11px 15px',
            border: '1.5px solid var(--line)', borderRadius: 22,
            background: 'var(--bg2)', color: 'var(--ink)',
            fontFamily: 'var(--sans)', fontSize: 15, outline: 'none',
          }}
        />
      </div>

      {/* 결과 수 */}
      {query && (
        <div style={{ fontSize: 11, color: 'var(--ink3)', padding: '8px 20px 4px', flexShrink: 0 }}>
          {results.length > 0 ? `${results.length}건 검색됨` : '결과 없음'}
        </div>
      )}

      {/* 결과 목록 */}
      <div style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}>
        {!query && (
          <div style={{ padding: '40px 36px', textAlign: 'center', fontSize: 13, color: 'var(--ink3)', lineHeight: 1.8 }}>
            <span style={{ fontSize: 28, display: 'block', marginBottom: 8, opacity: .4 }}>🔍</span>
            검색어를 입력하세요.<br />제목과 본문에서 찾아드립니다.
          </div>
        )}
        {query && results.length === 0 && (
          <div style={{ padding: '60px 36px', textAlign: 'center', fontSize: 14, color: 'var(--ink3)', lineHeight: 1.8 }}>
            <span style={{ fontSize: 32, display: 'block', marginBottom: 10, opacity: .5 }}>🔎</span>
            '{query}'에 대한 검색 결과가 없습니다.
          </div>
        )}
        {results.map((r, i) => (
          <div key={i}
            onClick={() => router.push(`/books/${r.slug}/read/${r.artId}`)}
            style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)', cursor: 'pointer' }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.08em', color: 'var(--gold)', marginBottom: 4 }}>{r.catName}</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.4, marginBottom: 5, wordBreak: 'keep-all' }}
              dangerouslySetInnerHTML={{ __html: r.title.replace(new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), m => `<mark style="background:rgba(255,224,102,.55)">${m}</mark>`) }} />
            <div style={{ fontSize: 12.5, color: 'var(--ink2)', lineHeight: 1.6, wordBreak: 'keep-all' }}
              dangerouslySetInnerHTML={{ __html: r.snippet }} />
          </div>
        ))}
      </div>
    </div>
  )
}
