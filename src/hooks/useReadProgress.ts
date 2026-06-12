'use client'
import { useState, useCallback, useEffect } from 'react'

const STREAK_KEY   = 'meslap_streak'
const READTIME_KEY = 'meslap_readtime'
const READ_ARTS    = 'meslap_read_arts'
const LASTPOS_KEY  = 'meslap_lastpos'

export interface StreakData {
  streak: number
  best: number
  totalDays: number
  lastDate: string
}

export interface LastPos {
  artIdx: number
  artId:  string
  slug:   string
  pageIdx: number
  savedAt: number
}

export function useReadProgress(slug: string) {
  const [streak, setStreak] = useState<StreakData>({ streak: 0, best: 0, totalDays: 0, lastDate: '' })
  const [readArts, setReadArts] = useState<Set<string>>(new Set())
  const [readStartTime, setReadStartTime] = useState(0)

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}')
      setStreak({ streak: s.streak || 0, best: s.best || 0, totalDays: s.totalDays || 0, lastDate: s.lastDate || '' })
      const arts = JSON.parse(localStorage.getItem(READ_ARTS) || '[]')
      setReadArts(new Set(arts))
    } catch (_) {}
  }, [])

  const recordReadingDay = useCallback(() => {
    try {
      const s: StreakData = JSON.parse(localStorage.getItem(STREAK_KEY) || '{}') as StreakData
      const today     = new Date().toISOString().slice(0, 10)
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
      if (s.lastDate === today) return
      const newStreak = s.lastDate === yesterday ? (s.streak || 0) + 1 : 1
      const next = { streak: newStreak, best: Math.max(s.best || 0, newStreak), totalDays: (s.totalDays || 0) + 1, lastDate: today }
      localStorage.setItem(STREAK_KEY, JSON.stringify(next))
      setStreak(next)
    } catch (_) {}
  }, [])

  const startReadTimer = useCallback(() => setReadStartTime(Date.now()), [])

  const saveReadingTime = useCallback(() => {
    if (!readStartTime) return
    const elapsed = Math.floor((Date.now() - readStartTime) / 1000)
    if (elapsed < 5 || elapsed > 7200) { setReadStartTime(0); return }
    try {
      const t = JSON.parse(localStorage.getItem(READTIME_KEY) || '{}')
      const today = new Date().toISOString().slice(0, 10)
      if (t.lastDate !== today) t.todaySec = 0
      t.totalSec = (t.totalSec || 0) + elapsed
      t.todaySec = (t.todaySec || 0) + elapsed
      t.lastDate = today
      localStorage.setItem(READTIME_KEY, JSON.stringify(t))
    } catch (_) {}
    setReadStartTime(0)
  }, [readStartTime])

  const markArtRead = useCallback((artId: string) => {
    if (!artId) return
    setReadArts(prev => {
      const next = new Set(prev)
      next.add(artId)
      try { localStorage.setItem(READ_ARTS, JSON.stringify(Array.from(next))) } catch (_) {}
      return next
    })
  }, [])

  const saveLastPos = useCallback((pos: Omit<LastPos, 'savedAt'>) => {
    try { localStorage.setItem(LASTPOS_KEY, JSON.stringify({ ...pos, savedAt: Date.now() })) } catch (_) {}
  }, [])

  const getLastPos = useCallback((): LastPos | null => {
    try {
      const p = JSON.parse(localStorage.getItem(LASTPOS_KEY) || 'null') as LastPos | null
      if (p && p.slug === slug) return p
    } catch (_) {}
    return null
  }, [slug])

  const getTotalReadSec = useCallback(() => {
    try { return JSON.parse(localStorage.getItem(READTIME_KEY) || '{}').totalSec || 0 } catch { return 0 }
  }, [])

  return {
    streak, readArts,
    recordReadingDay, startReadTimer, saveReadingTime,
    markArtRead, saveLastPos, getLastPos, getTotalReadSec,
  }
}
