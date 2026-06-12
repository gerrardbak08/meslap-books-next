import { NextResponse } from 'next/server'
import { getFlatArticles } from '@/lib/books'

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const articles = getFlatArticles(slug)
  return NextResponse.json(articles)
}
