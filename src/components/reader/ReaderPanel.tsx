'use client'
import styles from './ReaderPanel.module.css'
import type { ThemeMode, FontKey } from '@/types'

interface ReaderPanelProps {
  show: boolean
  onClose: () => void
  theme: ThemeMode
  fontKey: FontKey
  fontSize: number
  lineHeight: number
  readMode: 'scroll' | 'page'
  onTheme: (t: ThemeMode) => void
  onFont: (k: FontKey) => void
  onFontSize: (d: number) => void
  onLineHeight: (lv: number) => void
  onReadMode: (m: 'scroll' | 'page') => void
  onSync?: () => void
  onLegal?: () => void
  fsName: string
  lhName: string
}

const FONTS: { key: FontKey; label: string; style: string }[] = [
  { key: 'noto',        label: '본명조',    style: "'Noto Serif KR',serif" },
  { key: 'nanummyeong', label: '나눔명조',  style: "'Nanum Myeongjo',serif" },
  { key: 'gowun',       label: '고운바탕',  style: "'Gowun Batang',serif" },
  { key: 'pretendard',  label: '프리텐다드', style: "'Pretendard Variable',sans-serif" },
  { key: 'nanumgothic', label: '나눔고딕',  style: "'Nanum Gothic',sans-serif" },
]

const LH_NAMES = ['좁게', '보통', '넓게', '아주넓게']
const FS_NAMES = ['작게', '보통', '조금 크게', '크게', '아주 크게']

export default function ReaderPanel({
  show, onClose,
  theme, fontKey, fontSize, lineHeight, readMode,
  onTheme, onFont, onFontSize, onLineHeight, onReadMode,
  onSync, onLegal,
}: ReaderPanelProps) {
  return (
    <>
      {show && (
        <div
          style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.3)', zIndex: 80 }}
          onClick={onClose}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: 0, right: 0, bottom: 0,
          background: 'var(--bg)',
          borderRadius: '22px 22px 0 0',
          padding: '20px 22px calc(env(safe-area-inset-bottom) + 36px)',
          transform: show ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform .35s var(--ease)',
          zIndex: 81,
          boxShadow: '0 -8px 32px rgba(0,0,0,.15)',
          maxHeight: '82%',
          overflowY: 'auto',
        }}
      >
        <div style={{ width: 36, height: 4, background: 'var(--line)', borderRadius: 2, margin: '0 auto 20px' }} />

        {/* 테마 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 10 }}>테마</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['white', 'sepia', 'night'] as ThemeMode[]).map(t => (
              <button key={t} onClick={() => onTheme(t)}
                style={{
                  flex: 1, padding: '13px 0', borderRadius: 12,
                  border: `2px solid ${theme === t ? 'var(--gold)' : 'var(--line)'}`,
                  cursor: 'pointer', fontSize: 13, fontWeight: 600,
                  background: t === 'white' ? '#FBF8F2' : t === 'sepia' ? '#F4ECD8' : '#161514',
                  color: t === 'white' ? '#1A1714' : t === 'sepia' ? '#3A2F1E' : '#D8D2C8',
                }}
              >
                {t === 'white' ? '백색' : t === 'sepia' ? '세피아' : '야간'}
              </button>
            ))}
          </div>
        </div>

        {/* 글꼴 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 10 }}>글꼴</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {FONTS.map(f => (
              <button key={f.key} onClick={() => onFont(f.key)}
                style={{
                  padding: '10px 14px', borderRadius: 12,
                  border: `2px solid ${fontKey === f.key ? 'var(--gold)' : 'var(--line)'}`,
                  background: 'var(--bg2)', cursor: 'pointer',
                  fontFamily: f.style, fontSize: 14, fontWeight: 600,
                  color: fontKey === f.key ? 'var(--gold)' : 'var(--ink)',
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* 글자 크기 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 10 }}>
            글자 크기
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => onFontSize(-1)}
              style={{ width: 50, height: 46, borderRadius: 12, border: '1px solid var(--line)', background: 'var(--bg2)', cursor: 'pointer', fontFamily: 'var(--serif)', fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>가</button>
            <span style={{ flex: 1, textAlign: 'center', fontSize: 13, color: 'var(--ink2)', fontWeight: 500 }}>{FS_NAMES[fontSize]}</span>
            <button onClick={() => onFontSize(1)}
              style={{ width: 50, height: 46, borderRadius: 12, border: '1px solid var(--line)', background: 'var(--bg2)', cursor: 'pointer', fontFamily: 'var(--serif)', fontWeight: 600, fontSize: 21, color: 'var(--ink)' }}>가</button>
          </div>
        </div>

        {/* 줄간격 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 10 }}>
            줄간격 · <span>{LH_NAMES[lineHeight]}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {LH_NAMES.map((name, lv) => (
              <button key={lv} onClick={() => onLineHeight(lv)}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 12,
                  border: `2px solid ${lineHeight === lv ? 'var(--gold)' : 'var(--line)'}`,
                  background: 'var(--bg2)', cursor: 'pointer', fontSize: 12.5, fontWeight: 600,
                  color: lineHeight === lv ? 'var(--gold)' : 'var(--ink)',
                }}
              >{name}</button>
            ))}
          </div>
        </div>

        {/* 보기 방식 */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink3)', marginBottom: 10 }}>보기 방식</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['scroll', 'page'] as const).map(m => (
              <button key={m} onClick={() => onReadMode(m)}
                style={{
                  flex: 1, padding: '13px 0', borderRadius: 12,
                  border: `2px solid ${readMode === m ? 'var(--gold)' : 'var(--line)'}`,
                  background: 'var(--bg2)', cursor: 'pointer', fontSize: 13, fontWeight: 600,
                  color: readMode === m ? 'var(--gold)' : 'var(--ink)',
                }}
              >{m === 'scroll' ? '스크롤' : '페이지 넘김'}</button>
            ))}
          </div>
        </div>

        {/* 약관·클라우드 동기화 */}
        {onLegal && (
          <div style={{ marginBottom: 8 }}>
            <button onClick={() => { onClose(); onLegal() }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '14px 16px', border: '1px solid var(--line)', borderRadius: 12, background: 'none', cursor: 'pointer', color: 'var(--ink)', fontSize: 13.5, fontWeight: 600 }}>
              <span>약관·정책</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
        )}
        {onSync && (
          <div>
            <button onClick={() => { onClose(); onSync() }}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '14px 16px', border: '1px solid var(--line)', borderRadius: 12, background: 'none', cursor: 'pointer', color: 'var(--ink)', fontSize: 13.5, fontWeight: 600 }}>
              <span>☁️ 클라우드 동기화</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
            </button>
          </div>
        )}
      </div>
    </>
  )
}
