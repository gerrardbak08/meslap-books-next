'use client'
import { useCallback } from 'react'
import type { Highlight } from '@/types'

const PREFIX = 'meslap_marks_'

export function useHighlights() {
  const getByArt = useCallback((artId: string): Highlight[] => {
    try { return JSON.parse(localStorage.getItem(PREFIX + artId) || '[]') } catch { return [] }
  }, [])

  const saveByArt = useCallback((artId: string, marks: Highlight[]) => {
    try { localStorage.setItem(PREFIX + artId, JSON.stringify(marks)) } catch (_) {}
  }, [])

  const getAll = useCallback((): Highlight[] => {
    const result: Highlight[] = []
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i)
        if (k?.startsWith(PREFIX)) {
          result.push(...JSON.parse(localStorage.getItem(k) || '[]'))
        }
      }
    } catch (_) {}
    return result
  }, [])

  const deleteById = useCallback((artId: string, markId: string) => {
    const marks = getByArt(artId).filter(m => m.id !== markId)
    saveByArt(artId, marks)
  }, [getByArt, saveByArt])

  return { getByArt, saveByArt, getAll, deleteById }
}
