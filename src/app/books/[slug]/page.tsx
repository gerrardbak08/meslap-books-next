import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBookMeta, getAllSlugs } from '@/lib/books'
import CoverClient from '@/components/reader/CoverClient'

interface Props { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return getAllSlugs().map(slug => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const meta = getBookMeta(slug)
  if (!meta) return {}
  const title = meta.title.replace(/<br>/g, ' ')
  return { title, description: meta.subtitle, openGraph: { title, description: meta.subtitle } }
}

export default async function BookCoverPage({ params }: Props) {
  const { slug } = await params
  const meta = getBookMeta(slug)
  if (!meta) notFound()
  return <CoverClient meta={meta} />
}
