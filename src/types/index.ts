export interface BookMeta {
  slug: string; series: string; title: string; subtitle: string
  author?: string; church?: string
  coverFrom: string; coverTo: string; coverMotif?: string; volume?: string
  price: number; free: boolean; count?: number; published?: boolean; current?: boolean
}

export type BlockType = 'p' | 'h2' | 'h3' | 'lead' | 'pq' | 'scripture' | 'heading'
export interface Block { t: BlockType; c: string; ref?: string; lvl?: number }

export interface Article {
  id: string; log_no?: string | null
  label: string; title: string; sub?: string; date?: string; url?: string
  blocks: Block[]; catName?: string; cat?: string
}

export interface Chapter { cat: string; catName: string; articles: Article[] }

export interface Bookmark {
  id: string; artId: string; artIdx: number
  artTitle: string; bookSlug: string; bookTitle: string
  pageIdx: number | null; date: string
}

export interface Highlight {
  id: string; artId: string; text: string
  color: 'yellow' | 'pink' | 'blue' | 'underline'
  paraIdx: number; createdAt: string
}

export interface Note {
  id: string; artId: string; artTitle: string; bookTitle: string
  quote: string; memo: string; date: string
}

export type ThemeMode = 'white' | 'sepia' | 'night'
export type ReadMode  = 'scroll' | 'page'
export type FontKey   = 'noto' | 'nanummyeong' | 'gowun' | 'pretendard' | 'nanumgothic'

export interface ReaderPrefs {
  theme: ThemeMode; fontKey: FontKey
  fontSize: number; lineHeight: number; readMode: ReadMode
}

export interface ChallengeStats {
  streak: number; best: number; totalDays: number
  hlCount: number; memoCount: number; bmkCount: number
  totalReadSec: number; todayReadSec: number
}
