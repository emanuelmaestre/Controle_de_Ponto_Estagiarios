import { NextRequest, NextResponse } from 'next/server'
import { requireManager } from '@/lib/route-auth'
import { createSupabaseServiceClient } from '@/lib/supabase/server'

// Exclusão lógica: oculta o cadastro do sistema e bloqueia o acesso,
// mas mantém o perfil e o histórico no banco.
export async function POST(request: NextRequest) {
  const auth = await requireManager()
  if (!auth.ok) return auth.response

  const { intern_id } = await request.json().catch(() => ({}))
  if (!intern_id || typeof intern_id !== 'string') {
    return NextResponse.json({ error: 'Estagiário inválido' }, { status: 400 })
  }
  if (intern_id === auth.user.id) {
    return NextResponse.json({ error: 'Ação não permitida' }, { status: 400 })
  }

  const db = createSupabaseServiceClient()

  const { data: intern } = await db
    .from('profiles').select('id, role').eq('id', intern_id).is('deleted_at', null).maybeSingle()
  if (!intern || intern.role !== 'intern') {
    return NextResponse.json({ error: 'Estagiário não encontrado' }, { status: 404 })
  }

  // Fecha um ponto que tenha ficado aberto
  await db.from('time_records')
    .update({ clock_out: new Date().toISOString() })
    .eq('intern_id', intern_id).is('clock_out', null)

  const { error } = await db.from('profiles').update({
    deleted_at: new Date().toISOString(),
    deleted_by: auth.user.id,
    is_active: false,
  }).eq('id', intern_id)
  if (error) return NextResponse.json({ error: 'Erro ao excluir cadastro.' }, { status: 500 })

  // Bloqueia login e renovação de sessão (~100 anos)
  await db.auth.admin.updateUserById(intern_id, { ban_duration: '876000h' })

  return NextResponse.json({ success: true })
}
