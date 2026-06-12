'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import type { Article, BookMeta, Chapter } from '@/types'
import ArticleBody from './ArticleBody'
import ReaderPanel from './ReaderPanel'
import { useReaderPrefs } from '@/hooks/useReaderPrefs'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useReadProgress } from '@/hooks/useReadProgress'
import { useToast } from '@/hooks/useToast'
import { Toast } from '@/components/ui/Toast'

interface Props {
  meta: BookMeta
  articles: Article[]
  chapters: Chapter[]
  initialIdx: number
}

export default function ReaderClient({ meta, articles, chapters, initialIdx }: Props) {
  const router = useRouter()
  const [curIdx, setCurIdx]     = useState(initialIdx)
  const [panelOpen, setPanelOpen] = useState(false)
  const [topHidden, setTopHidden] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const { prefs, setTheme, setFontKey, changeFontSize, setLineHeight, setReadMode } = useReaderPrefs()
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarks()
  const { recordReadingDay, startReadTimer, saveReadingTime, markArtRead, saveLastPos } = useReadProgress(meta.slug)
  const { message: toastMsg, showToast, clearToast } = useToast()

  const art = articles[curIdx]

  // 아티클 변경 시 처리
  useEffect(() => {
    if (!art) return
    // URL 업데이트
    router.replace(`/books/${meta.slug}/read/${art.id}`, { scroll: false })
    // 이어읽기 위치 저장
    saveLastPos({ artIdx: curIdx, artId: art.id, slug: meta.slug, pageIdx: 0 })
    // 독서 기록
    recordReadingDay()
    startReadTimer()
    markArtRead(art.id)
    // 스크롤 맨 위로
    scrollRef.current?.scrollTo({ top: 0 })
  }, [curIdx, art?.id])

  // 페이지 이탈 시 독서 시간 저장
  useEffect(() => {
    return () => { saveReadingTime() }
  }, [])

  const goToIdx = useCallback((idx: number) => {
    if (idx < 0 || idx >= articles.length) return
    saveReadingTime()
    setCurIdx(idx)
  }, [articles.length, saveReadingTime])

  if (!art) return null

  const bookmarked = isBookmarked(art.id, meta.slug)

  const handleBookmark = () => {
    if (bookmarked) {
      removeBookmark(art.id)
      showToast('책갈피가 제거됐습니다')
    } else {
      addBookmark({
        id:        Date.now().toString(36),
        artId:     art.id,
        artIdx:    curIdx,
        artTitle:  art.title.replace(/<br>/g, ' '),
        bookSlug:  meta.slug,
        bookTitle: meta.title.replace(/<br>/g, ' '),
        pageIdx:   null,
        date:      new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }),
      })
      showToast('📖 책갈피가 저장됐습니다')
    }
  }

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--bg)' }}>
      {/* 상단바 */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: 'calc(env(safe-area-inset-top) + 8px) 12px 8px',
        background: 'var(--bg)', flexShrink: 0,
        opacity: topHidden ? 0 : 1,
        transform: topHidden ? 'translateY(-100%)' : 'none',
        transition: 'opacity .25s, transform .25s var(--ease)',
        pointerEvents: topHidden ? 'none' : 'auto',
      }}>
        <button onClick={() => { saveReadingTime(); router.push(`/books/${meta.slug}`) }}
          style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </button>

        <span style={{ fontSize: 12, color: 'var(--ink3)', fontWeight: 500, flex: 1, textAlign: 'center', padding: '0 6px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {art.catName}
        </span>

        <div style={{ display: 'flex', alignItems: 'center' }}>
          <button onClick={handleBookmark}
            style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: bookmarked ? 'var(--gold)' : 'var(--ink2)', borderRadius: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill={bookmarked ? 'var(--gold)' : 'none'} stroke="currentColor" strokeWidth="1.6">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
          <button onClick={() => router.push(`/notes`)}
            style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/>
            </svg>
          </button>
          <button onClick={() => router.push('/search')}
            style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'none', cursor: 'pointer', color: 'var(--ink2)', borderRadius: 10 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
          </button>
        </div>
      </div>

      {/* 진행률 바 */}
      <div style={{ height: 3, background: 'var(--line)', flexShrink: 0 }}>
        <div style={{ height: '100%', background: 'var(--gold)', width: `${((curIdx + 1) / articles.length) * 100}%`, transition: 'width .15s linear', boxShadow: '0 0 6px rgba(154,123,79,.4)' }} />
      </div>

      {/* 스크롤 영역 */}
      <div
        ref={scrollRef}
        style={{ flex: 1, overflowY: 'auto', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
        onClick={e => {
          if ((e.target as HTMLElement).closest('button')) return
          setTopHidden(v => !v)
        }}
      >
        <ArticleBody
          label={art.label}
          title={art.title}
          sub={art.sub}
          blocks={art.blocks}
          prevTitle={articles[curIdx - 1]?.title}
          nextTitle={articles[curIdx + 1]?.title}
          onPrev={curIdx > 0 ? () => goToIdx(curIdx - 1) : undefined}
          onNext={curIdx < articles.length - 1 ? () => goToIdx(curIdx + 1) : undefined}
        />
      </div>

      {/* 하단 컨트롤 */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-around',
        padding: `12px 20px calc(env(safe-area-inset-bottom) + 12px)`,
        borderTop: '1px solid var(--line)', background: 'var(--bg)', flexShrink: 0,
        opacity: topHidden ? 0 : 1,
        transform: topHidden ? 'translateY(100%)' : 'none',
        transition: 'opacity .25s, transform .25s var(--ease)',
        pointerEvents: topHidden ? 'none' : 'auto',
      }}>
        {[
          { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M15 18l-6-6 6-6"/></svg>, label: '이전', onClick: () => goToIdx(curIdx - 1) },
          { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7V4h16v3M9 20h6M12 4v16"/></svg>, label: '설정', onClick: () => setPanelOpen(true) },
          { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 6h16M4 12h16M4 18h16"/></svg>, label: '목차', onClick: () => router.push(`/books/${meta.slug}/contents`) },
          { icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 18l6-6-6-6"/></svg>, label: '다음', onClick: () => goToIdx(curIdx + 1) },
        ].map(({ icon, label, onClick }) => (
          <button key={label} onClick={onClick}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, border: 'none', background: 'none', color: 'var(--ink2)', cursor: 'pointer', padding: '4px 10px', borderRadius: 10, minWidth: 52 }}>
            {icon}
            <span style={{ fontSize: 10, fontWeight: 500 }}>{label}</span>
          </button>
        ))}
      </div>

      {/* 설정 패널 */}
      <ReaderPanel
        show={panelOpen}
        onClose={() => setPanelOpen(false)}
        theme={prefs.theme}
        fontKey={prefs.fontKey}
        fontSize={prefs.fontSize}
        lineHeight={prefs.lineHeight}
        readMode={prefs.readMode}
        onTheme={setTheme}
        onFont={setFontKey}
        onFontSize={changeFontSize}
        onLineHeight={setLineHeight}
        onReadMode={setReadMode}
        fsName=""
        lhName=""
      />

      <Toast message={toastMsg} onDone={clearToast} />
    </div>
  )
}
