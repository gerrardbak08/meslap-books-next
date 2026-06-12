'use client'
import { useState, useCallback, useEffect } from 'react'
import type { Bookmark } from '@/types'

const KEY = 'meslap_bookmarks'

function load(): Bookmark[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}
function save(arr: Bookmark[]) {
  try { localStorage.setItem(KEY, JSON.stringify(arr)) } catch (_) {}
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])

  useEffect(() => { setBookmarks(load()) }, [])

  const addBookmark = useCallback((bm: Bookmark) => {
    setBookmarks(prev => {
      const next = [bm, ...prev.filter(b => b.id !== bm.id)]
      save(next)
      return next
    })
  }, [])

  const removeBookmark = useCallback((id: string) => {
    setBookmarks(prev => {
      const next = prev.filter(b => b.id !== id)
      save(next)
      return next
    })
  }, [])

  const isBookmarked = useCallback((artId: string, bookSlug: string) =>
    bookmarks.some(b => b.artId === artId && b.bookSlug === bookSlug),
  [bookmarks])

  return { bookmarks, addBookmark, removeBookmark, isBookmarked }
}
