import { notFound } from 'next/navigation'
import { getBookMeta, getBookChapters } from '@/lib/books'
import ContentsClient from '@/components/reader/ContentsClient'

interface Props { params: Promise<{ slug: string }> }

export default async function ContentsPage({ params }: Props) {
  const { slug } = await params
  const meta = getBookMeta(slug)
  if (!meta) notFound()
  const chapters = getBookChapters(slug)
  return <ContentsClient meta={meta} chapters={chapters} />
}
