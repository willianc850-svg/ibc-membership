import { createClient } from '@/lib/supabase/server'
import DashboardShell from '@/components/DashboardShell'
import { PermissaoProvider } from '@/lib/hooks/usePermissao'
import { roleDe, type Role } from '@/lib/permissao'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let role: Role = null
  if (user) {
    const { data } = await supabase
      .from('perfis')
      .select('role')
      .eq('id', user.id)
      .single()
    role = roleDe(data?.role) ?? 'USER'
  }

  return (
    <PermissaoProvider roleInicial={role} userIdInicial={user?.id ?? null}>
      <DashboardShell>{children}</DashboardShell>
    </PermissaoProvider>
  )
}
