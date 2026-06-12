/**
 * books.ts — 책 데이터 로드 (빌드 타임, 서버 컴포넌트 전용)
 * articles_classified.json + books.config.json → 타입화된 데이터
 */
import path from 'path'
import fs   from 'fs'
import type { BookMeta, Chapter, Article } from '@/types'

const ROOT        = path.resolve(process.cwd())
const CONFIG_PATH = path.join(ROOT, 'books.config.json')
const DATA_PATH   = path.join(ROOT, 'data', 'articles_classified.json')

const ROMAN = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX']

// raw 기사 타입 (articles_classified.json 원본)
interface RawArticle {
  log_no?: string; id?: string; title?: string; category_1?: string
  category_2?: string; category_3?: string; date?: string; url?: string; body?: string
}
let _config: ReturnType<typeof loadConfig> | null = null
let _raw: RawArticle[] | null = null

function loadConfig() {
  return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'))
}
function getConfig() {
  if (!_config) _config = loadConfig()
  return _config!
}
function getRawArticles(): RawArticle[] {
  if (!_raw) {
    const raw = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'))
    _raw = Array.isArray(raw) ? raw : (raw.articles || [])
  }
  return _raw!
}

// ── 본문 텍스트 → 블록 배열 (build_book.js와 동일 로직) ──────
function escHtml(str: string) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;')
}

function detectHeading(line: string) {
  const t = line.trim()
  if (!t || t.length > 60) return null
  if (/^\d+[.)]\s/.test(t)) return { lvl: 2 }
  if (/^(첫째|둘째|셋째|넷째|다섯째|여섯째)[,，]?\s/.test(t)) return { lvl: 2 }
  if (/^(본문|본론|결론|서론|들어가며|마치며|정리|요약)[|_]/.test(t)) return { lvl: 3 }
  if (/^[\[【〔]\S/.test(t)) return { lvl: 3 }
  if (/^(Point|KEY|핵심|요점)\s*\d*[.:]?\s/i.test(t)) return { lvl: 3 }
  const endsBad   = /[.?!…,]$/.test(t)
  const startsBad = /^["""'\d]/.test(t)
  const wc = t.split(/\s+/).filter(Boolean).length
  if (t.length <= 28 && !endsBad && !startsBad && wc <= 8) return { lvl: 3, soft: true }
  return null
}

function bodyToBlocks(body: string) {
  const blocks: Article['blocks'] = []
  const lines = body.split(/\n{2,}/).map(l => l.trim()).filter(Boolean)
  const detected = lines.map(detectHeading)
  const hCount = detected.filter(Boolean).length
  const disableSoft = lines.length >= 4 && hCount > lines.length * 0.4
  let isFirst = true

  lines.forEach((line, i) => {
    const h = detected[i]
    if (h && !(h.soft && disableSoft)) {
      blocks.push({ t: h.lvl === 2 ? 'h2' : 'h3', c: escHtml(line) })
      return
    }
    const sm = line.match(/^([가-힣A-Za-z]+\s*\d+:\d+[\-\d]*)\s+(.+)/s)
    if (sm) { blocks.push({ t: 'scripture', ref: sm[1].trim(), c: escHtml(sm[2].trim()) }); return }
    if ((line.startsWith('"') || line.startsWith('\u201c') || line.startsWith('\u201d')) && line.length < 120) {
      blocks.push({ t: 'pq', c: escHtml(line) }); return
    }
    if (isFirst && line.length < 80) { blocks.push({ t: 'lead', c: escHtml(line) }); isFirst = false; return }
    isFirst = false
    blocks.push({ t: 'p', c: escHtml(line) })
  })

  if (!blocks.length) blocks.push({ t: 'p', c: '(본문을 불러올 수 없습니다.)' })
  return blocks
}

// ── 공개 API ─────────────────────────────────────────────────

export function getBookCatalog(): BookMeta[] {
  const config = getConfig()
  return config.books
    .filter((b: { published?: boolean }) => b.published !== false)
    .map((b: BookMeta & { category: string }) => ({
      slug:       b.slug,
      series:     b.series,
      title:      b.title,
      subtitle:   b.subtitle,
      author:     config.author,
      church:     config.church,
      coverFrom:  b.coverFrom,
      coverTo:    b.coverTo,
      coverMotif: b.coverMotif,
      volume:     b.volume,
      price:      b.price,
      free:       true,       // ← 모든 책 무료 오픈
      published:  true,
    }))
}

export function getBookMeta(slug: string): BookMeta | null {
  return getBookCatalog().find(b => b.slug === slug) ?? null
}

export function getBookChapters(slug: string): Chapter[] {
  const config = getConfig()
  const book   = config.books.find((b: { slug: string }) => b.slug === slug)
  if (!book) return []

  const category = book.category as string
  const filtered = getRawArticles().filter(a => a.category_1 === category)
  if (!filtered.length) return []

  const grouped: Record<string, RawArticle[]> = {}
  const order: string[] = []
  for (const a of filtered) {
    const key = a.category_2 || category
    if (!grouped[key]) { grouped[key] = []; order.push(key) }
    grouped[key].push(a)
  }

  return order.map((chapName, ci) => ({
    cat:     ROMAN[ci] || String(ci + 1),
    catName: chapName,
    articles: grouped[chapName].map((a, ai) => ({
      id:      a.log_no || a.id || String(Math.random()),
      log_no:  a.log_no ?? null,
      label:   `${ROMAN[ci] || ci + 1}-${ai + 1} · ${chapName}`,
      title:   escHtml(a.title || '제목 없음'),
      sub:     escHtml(a.category_3 || ''),
      date:    escHtml(a.date || ''),
      url:     a.url || '',
      blocks:  bodyToBlocks(a.body || ''),
      catName: chapName,
      cat:     ROMAN[ci] || String(ci + 1),
    })) as Article[],
  }))
}

export function getFlatArticles(slug: string): Article[] {
  return getBookChapters(slug).flatMap(ch =>
    ch.articles.map(a => ({ ...a, catName: ch.catName, cat: ch.cat }))
  )
}

export function getAllSlugs(): string[] {
  return getConfig().books
    .filter((b: { published?: boolean }) => b.published !== false)
    .map((b: { slug: string }) => b.slug)
}
