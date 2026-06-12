import { createClient } from '@/lib/supabase/server'
import { getBookCatalog } from '@/lib/books'
import ShelfClient from '@/components/shelf/ShelfClient'

export const metadata = { title: '내 서재' }

export default async function ShelfPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }))
  const catalog = getBookCatalog()

  return <ShelfClient catalog={catalog} user={user} />
}
