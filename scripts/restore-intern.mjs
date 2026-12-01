// Restaura um cadastro "excluído" pelo painel admin.
// Uso: node --env-file=.env.local scripts/restore-intern.mjs <email>
import { createClient } from '@supabase/supabase-js'

const email = process.argv[2]
if (!email) { console.error('Informe o e-mail.'); process.exit(1) }

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

const { data: p, error } = await db.from('profiles')
  .update({ deleted_at: null, deleted_by: null, is_active: true })
  .eq('email', email).select('id, full_name').maybeSingle()
if (error || !p) { console.error('Cadastro não encontrado.', error?.message ?? ''); process.exit(1) }

const { error: banErr } = await db.auth.admin.updateUserById(p.id, { ban_duration: 'none' })
if (banErr) { console.error('Perfil restaurado, mas falhou remover o ban:', banErr.message); process.exit(1) }
console.log(`Restaurado: ${p.full_name}`)
