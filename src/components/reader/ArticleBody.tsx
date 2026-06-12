'use client'
import type { Block } from '@/types'

interface ArticleBodyProps {
  label: string
  title: string
  sub?: string
  blocks: Block[]
  bibleNotice?: string
  prevTitle?: string
  nextTitle?: string
  onPrev?: () => void
  onNext?: () => void
}

export default function ArticleBody({
  label, title, sub, blocks,
  bibleNotice,
  prevTitle, nextTitle,
  onPrev, onNext,
}: ArticleBodyProps) {
  return (
    <div
      style={{
        padding: '28px 22px 60px',
        maxWidth: '100%',
        WebkitUserSelect: 'none',
        userSelect: 'none',
        WebkitTouchCallout: 'none',
      } as React.CSSProperties}
    >
      {/* 레이블 */}
      <div style={{
        fontSize: 11, fontWeight: 600, letterSpacing: '.1em',
        textTransform: 'uppercase', color: 'var(--gold)',
        textAlign: 'center', marginBottom: 14,
      }}>
        {label}
      </div>

      {/* 제목 */}
      <h1 style={{
        fontFamily: 'var(--reader-font)', fontSize: 24, fontWeight: 700,
        lineHeight: 1.5, color: 'var(--ink)', textAlign: 'center',
        wordBreak: 'keep-all', marginBottom: 10,
      }}
        dangerouslySetInnerHTML={{ __html: title }}
      />

      {/* 부제 */}
      {sub && (
        <p style={{
          fontFamily: 'var(--reader-font)', fontSize: 14, fontStyle: 'italic',
          fontWeight: 300, color: 'var(--ink2)', textAlign: 'center', marginBottom: 22,
        }}>
          {sub}
        </p>
      )}

      {/* 구분선 */}
      <div style={{ width: 28, height: 1, background: 'var(--gold)', margin: '0 auto 28px' }} />

      {/* 블록 렌더 */}
      {blocks.map((b, i) => {
        if (b.t === 'h2') return (
          <h2 key={i} style={{
            fontFamily: 'var(--reader-font)',
            fontSize: 'calc(var(--reader-fs) + 4px)', fontWeight: 700,
            lineHeight: 1.5, color: 'var(--ink)',
            margin: '40px 0 16px', wordBreak: 'keep-all',
          }}>
            <span style={{ display: 'block', width: 26, height: 2, background: 'var(--gold)', borderRadius: 1, marginBottom: 13 }} />
            <span dangerouslySetInnerHTML={{ __html: b.c }} />
          </h2>
        )

        if (b.t === 'h3') return (
          <h3 key={i} style={{
            fontFamily: 'var(--reader-font)',
            fontSize: 'calc(var(--reader-fs) + 2px)', fontWeight: 600,
            lineHeight: 1.55, color: 'var(--ink)',
            margin: '28px 0 12px', paddingLeft: 11,
            borderLeft: '2px solid var(--gold)', wordBreak: 'keep-all',
          }}
            dangerouslySetInnerHTML={{ __html: b.c }}
          />
        )

        if (b.t === 'lead') return (
          <p key={i} style={{
            fontFamily: 'var(--reader-font)',
            fontSize: 'calc(var(--reader-fs) + 2px)', fontStyle: 'italic',
            color: 'var(--ink2)', textAlign: 'center',
            lineHeight: 1.85, marginBottom: 26,
          }}
            dangerouslySetInnerHTML={{ __html: b.c }}
          />
        )

        if (b.t === 'pq') return (
          <div key={i} style={{ margin: '32px 0', textAlign: 'center', padding: '0 4px' }}>
            <span style={{ display: 'block', width: 20, height: 1, background: 'var(--gold)', margin: '0 auto 16px' }} />
            <p style={{
              fontFamily: 'var(--reader-font)', fontStyle: 'italic',
              fontSize: 'calc(var(--reader-fs) + 2px)', color: 'var(--ink)', lineHeight: 1.7,
            }}
              dangerouslySetInnerHTML={{ __html: b.c }}
            />
          </div>
        )

        if (b.t === 'scripture') return (
          <div key={i} style={{
            borderLeft: '3px solid var(--gold)', background: 'var(--bg2)',
            borderRadius: '0 10px 10px 0', padding: '14px 16px 14px 18px',
            margin: '24px 0',
          }}>
            {b.ref && (
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--gold)', marginBottom: 7 }}>
                {b.ref}
              </div>
            )}
            <p style={{
              fontFamily: 'var(--reader-font)', fontStyle: 'italic',
              fontSize: 'calc(var(--reader-fs) - 1px)', lineHeight: 1.85, color: 'var(--ink2)',
            }}
              dangerouslySetInnerHTML={{ __html: b.c }}
            />
          </div>
        )

        // 기본 단락
        return (
          <p key={i} style={{
            fontFamily: 'var(--reader-font)',
            fontSize: 'var(--reader-fs)', lineHeight: 'var(--reader-lh)',
            color: 'var(--ink)', marginBottom: '1.4em',
            wordBreak: 'keep-all', letterSpacing: '-0.01em',
          }}
            dangerouslySetInnerHTML={{ __html: b.c }}
          />
        )
      })}

      {/* 저작권 */}
      <div style={{
        marginTop: 36, paddingTop: 16,
        borderTop: '1px solid var(--line)',
        fontSize: 10.5, lineHeight: 1.6, color: 'var(--ink3)',
        textAlign: 'center', wordBreak: 'keep-all',
      }}>
        {bibleNotice || '인용 성경 본문의 저작권은 각 번역본 저작권자에게 있습니다. 개역개정 © 대한성서공회 등.'}
      </div>

      {/* 이전/다음 네비 */}
      <div style={{ display: 'flex', gap: 8, marginTop: 40, paddingTop: 24, borderTop: '1px solid var(--line)' }}>
        <button
          onClick={onPrev}
          disabled={!onPrev}
          style={{
            flex: 1, padding: 14, border: '1px solid var(--line)', borderRadius: 12,
            background: 'none', cursor: onPrev ? 'pointer' : 'default',
            textAlign: 'left', opacity: onPrev ? 1 : 0.3,
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 3 }}>← 이전 글</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.4, wordBreak: 'keep-all' }}>
            {prevTitle ? prevTitle.replace(/<br>/g, ' ').substring(0, 28) : '—'}
          </div>
        </button>
        <button
          onClick={onNext}
          disabled={!onNext}
          style={{
            flex: 1, padding: 14, border: '1px solid var(--line)', borderRadius: 12,
            background: 'none', cursor: onNext ? 'pointer' : 'default',
            textAlign: 'right', opacity: onNext ? 1 : 0.3,
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 3 }}>다음 글 →</div>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', lineHeight: 1.4, wordBreak: 'keep-all' }}>
            {nextTitle ? nextTitle.replace(/<br>/g, ' ').substring(0, 28) : '—'}
          </div>
        </button>
      </div>
    </div>
  )
}
