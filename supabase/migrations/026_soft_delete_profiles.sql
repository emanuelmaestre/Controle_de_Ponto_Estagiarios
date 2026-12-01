-- Exclusão lógica de cadastros.
-- O botão "Excluir" do painel admin não apaga o perfil: marca deleted_at,
-- desativa o cadastro e bane o usuário no Supabase Auth (feito pela API).
-- Os registros de ponto e atividades ficam preservados.

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES profiles(id);

CREATE INDEX IF NOT EXISTS idx_profiles_deleted_at ON profiles (deleted_at) WHERE deleted_at IS NULL;

-- Para restaurar um cadastro (rodar no SQL Editor):
--   UPDATE profiles SET deleted_at = NULL, deleted_by = NULL, is_active = true WHERE email = '...';
-- e remover o ban: node scripts/restore-intern.mjs <email>
