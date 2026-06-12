/**
 * /books/[slug]/read/first → 첫 번째 글로 redirect
 */
import { NextResponse } from 'next/server'
import { getFlatArticles, getBookMeta } from '@/lib/books'
import { notFound } from 'next/navigation'

interface Context { params: Promise<{ slug: string }> }

export async function GET(_req: Request, { params }: Context) {
  const { slug } = await params
  const meta = getBookMeta(slug)
  if (!meta) return NextResponse.json({ error: 'not found' }, { status: 404 })

  const articles = getFlatArticles(slug)
  if (!articles.length) return NextResponse.json({ error: 'no articles' }, { status: 404 })

  return NextResponse.redirect(
    new URL(`/books/${slug}/read/${articles[0].id}`, process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000')
  )
}
