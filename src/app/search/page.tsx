import { getBookCatalog } from '@/lib/books'
import SearchClient from '@/components/search/SearchClient'

export const metadata = { title: '검색' }

export default function SearchPage() {
  const catalog = getBookCatalog()
  return <SearchClient catalog={catalog} />
}
