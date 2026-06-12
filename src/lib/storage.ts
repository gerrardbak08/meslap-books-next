/**
 * storage.ts — 로컬스토리지 읽기·쓰기 유틸
 *
 * HTML 앱의 getBookmarks / saveMarks 등을 TypeScript로 재구현.
 * 서버 컴포넌트에서는 호출 금지 (window 없음).
 */

import type { Bookmark, Note, Highlight, ReaderPrefs, ChallengeStats } from '@/types'

// ── 키 상수 ───────────────────────────────────────────────
const KEYS = {
  auth:       'meslap_user',
  bookmarks:  'meslap_bookmarks',
  notes:      'meslap_notes',
  streak:     'meslap_streak',
  readtime:   'meslap_readtime',
  readArts:   'meslap_read_arts',
  lastPos:    'meslap_lastpos',
  marksPrefix:'meslap_marks_',
  theme:      'meslap_theme',
  font:       'meslap_font',
  fontSize:   'meslap_fs',
  lineHeight: 'meslap_lh',
  readMode:   'meslap_readmode',
} as const

function safeGet<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function safeSet(key: string, value: unknown): void {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* quota */ }
}

// ── 책갈피 ────────────────────────────────────────────────
export const bookmarkStorage = {
  getAll: (): Bookmark[] => safeGet(KEYS.bookmarks, []),
  save: (items: Bookmark[]) => safeSet(KEYS.bookmarks, items),
  add: (item: Bookmark) => {
    const items = bookmarkStorage.getAll()
    items.unshift(item)
    bookmarkStorage.save(items)
  },
  remove: (id: string) => {
    bookmarkStorage.save(bookmarkStorage.getAll().filter(b => b.id !== id))
  },
}

// ── 메모 ─────────────────────────────────────────────────
export const noteStorage = {
  getAll: (): Note[] => safeGet(KEYS.notes, []),
  save: (items: Note[]) => safeSet(KEYS.notes, items),
  add: (item: Note) => {
    const items = noteStorage.getAll()
    items.unshift(item)
    noteStorage.save(items)
  },
  remove: (id: string) => {
    noteStorage.save(noteStorage.getAll().filter(n => n.id !== id))
  },
}

// ── 하이라이트 ────────────────────────────────────────────
export const highlightStorage = {
  getByArt: (artId: string): Highlight[] =>
    safeGet(KEYS.marksPrefix + artId, []),
  saveByArt: (artId: string, items: Highlight[]) =>
    safeSet(KEYS.marksPrefix + artId, items),
  getAll: (): Highlight[] => {
    if (typeof window === 'undefined') return []
    const result: Highlight[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith(KEYS.marksPrefix)) {
        result.push(...safeGet<Highlight[]>(key, []))
      }
    }
    return result
  },
}

// ── 이어읽기 위치 ─────────────────────────────────────────
export interface LastPos {
  artIdx: number
  artId:  string
  slug:   string
  pageIdx: number
  savedAt: number
}

export const lastPosStorage = {
  get: (): LastPos | null => safeGet(KEYS.lastPos, null),
  save: (pos: LastPos) => safeSet(KEYS.lastPos, pos),
}

// ── 읽은 글 Set ───────────────────────────────────────────
export const readArtsStorage = {
  getSet: (): Set<string> => new Set(safeGet<string[]>(KEYS.readArts, [])),
  add: (artId: string) => {
    const set = readArtsStorage.getSet()
    set.add(artId)
    safeSet(KEYS.readArts, [...set])
  },
}

// ── 독서 통계 (streak) ────────────────────────────────────
export const streakStorage = {
  get: (): Partial<ChallengeStats> & { lastDate?: string } =>
    safeGet(KEYS.streak, {}),
  save: (s: Partial<ChallengeStats> & { lastDate?: string }) =>
    safeSet(KEYS.streak, s),
}

// ── 리더 환경설정 ─────────────────────────────────────────
export const prefsStorage = {
  get: (): Partial<ReaderPrefs> => ({
    theme:      safeGet(KEYS.theme, 'white'),
    fontKey:    safeGet(KEYS.font, 'noto'),
    fontSize:   safeGet(KEYS.fontSize, 1),
    lineHeight: safeGet(KEYS.lineHeight, 1),
    readMode:   safeGet(KEYS.readMode, 'page'),
  }),
  save: (prefs: Partial<ReaderPrefs>) => {
    if (prefs.theme      != null) safeSet(KEYS.theme, prefs.theme)
    if (prefs.fontKey    != null) safeSet(KEYS.font, prefs.fontKey)
    if (prefs.fontSize   != null) safeSet(KEYS.fontSize, prefs.fontSize)
    if (prefs.lineHeight != null) safeSet(KEYS.lineHeight, prefs.lineHeight)
    if (prefs.readMode   != null) safeSet(KEYS.readMode, prefs.readMode)
  },
}
