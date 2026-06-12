'use client'
import { useState, useEffect, useCallback } from 'react'
import type { ReaderPrefs, ThemeMode, FontKey } from '@/types'

const FS_SIZES  = [14, 16, 18, 20, 22]
const LH_VALUES = [1.6, 1.9, 2.2, 2.5]

const DEFAULT: ReaderPrefs = {
  theme:      'white',
  fontKey:    'noto',
  fontSize:   1,
  lineHeight: 1,
  readMode:   'page',
}

const FONT_STACKS: Record<FontKey, string> = {
  noto:        "'Noto Serif KR', Georgia, serif",
  nanummyeong: "'Nanum Myeongjo', serif",
  gowun:       "'Gowun Batang', serif",
  pretendard:  "'Pretendard Variable', Pretendard, -apple-system, sans-serif",
  nanumgothic: "'Nanum Gothic', sans-serif",
}

export function useReaderPrefs() {
  const [prefs, setPrefs] = useState<ReaderPrefs>(DEFAULT)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    try {
      const saved: Partial<ReaderPrefs> = {
        theme:      (localStorage.getItem('meslap_theme') as ThemeMode) || 'white',
        fontKey:    (localStorage.getItem('meslap_font') as FontKey)    || 'noto',
        fontSize:   Math.max(0, Math.min(4, parseInt(localStorage.getItem('meslap_fs')  || '1', 10))),
        lineHeight: Math.max(0, Math.min(3, parseInt(localStorage.getItem('meslap_lh')  || '1', 10))),
        readMode:   (localStorage.getItem('meslap_readmode') as 'scroll' | 'page') || 'page',
      }
      setPrefs(p => ({ ...p, ...saved }))
    } catch (_) {}
    setMounted(true)
  }, [])

  // CSS 변수 동기화
  useEffect(() => {
    if (!mounted) return
    const root = document.documentElement
    root.style.setProperty('--reader-fs',   FS_SIZES[prefs.fontSize]   + 'px')
    root.style.setProperty('--reader-lh',   String(LH_VALUES[prefs.lineHeight]))
    root.style.setProperty('--reader-font', FONT_STACKS[prefs.fontKey])
    // 테마 클래스
    document.body.classList.remove('theme-sepia', 'theme-night')
    if (prefs.theme !== 'white') document.body.classList.add(`theme-${prefs.theme}`)
  }, [prefs, mounted])

  const setTheme = useCallback((theme: ThemeMode) => {
    setPrefs(p => ({ ...p, theme }))
    try { localStorage.setItem('meslap_theme', theme) } catch (_) {}
  }, [])

  const setFontKey = useCallback((fontKey: FontKey) => {
    setPrefs(p => ({ ...p, fontKey }))
    try { localStorage.setItem('meslap_font', fontKey) } catch (_) {}
  }, [])

  const changeFontSize = useCallback((delta: number) => {
    setPrefs(p => {
      const next = Math.max(0, Math.min(4, p.fontSize + delta))
      try { localStorage.setItem('meslap_fs', String(next)) } catch (_) {}
      return { ...p, fontSize: next }
    })
  }, [])

  const setLineHeight = useCallback((lv: number) => {
    const next = Math.max(0, Math.min(3, lv))
    setPrefs(p => ({ ...p, lineHeight: next }))
    try { localStorage.setItem('meslap_lh', String(next)) } catch (_) {}
  }, [])

  const setReadMode = useCallback((readMode: 'scroll' | 'page') => {
    setPrefs(p => ({ ...p, readMode }))
    try { localStorage.setItem('meslap_readmode', readMode) } catch (_) {}
  }, [])

  return {
    prefs, mounted,
    fsSizes: FS_SIZES, lhValues: LH_VALUES, fontStacks: FONT_STACKS,
    setTheme, setFontKey, changeFontSize, setLineHeight, setReadMode,
  }
}
