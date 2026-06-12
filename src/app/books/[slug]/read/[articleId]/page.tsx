import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBookMeta, getFlatArticles, getBookChapters } from '@/lib/books'
import ReaderClient from '@/components/reader/ReaderClient'

interface Props { params: Promise<{ slug: string; articleId: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, articleId } = await params
  const articles = getFlatArticles(slug)
  const article  = articles.find(a => a.id === articleId)
  if (!article) return {}
  const meta = getBookMeta(slug)
  return {
    title: article.title.replace(/<br>/g, ' '),
    description: meta?.subtitle,
  }
}

export default async function ReaderPage({ params }: Props) {
  const { slug, articleId } = await params
  const meta = getBookMeta(slug)
  if (!meta) notFound()

  const articles    = getFlatArticles(slug)
  const chapters    = getBookChapters(slug)
  const initialIdx  = articles.findIndex(a => a.id === articleId)
  if (initialIdx === -1) notFound()

  return (
    <ReaderClient
      meta={meta}
      articles={articles}
      chapters={chapters}
      initialIdx={initialIdx}
    />
  )
}
