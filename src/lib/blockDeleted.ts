import { redirect } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'

// Cadastro excluído pelo admin: encerra a sessão e volta ao login.
export async function blockDeletedUser(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase
    .from('profiles').select('deleted_at').eq('id', userId).maybeSingle()
  if (data?.deleted_at) redirect('/api/auth/signout')
}
