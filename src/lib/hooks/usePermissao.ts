'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import { roleDe, type Role } from '@/lib/permissao'

export type { Role }

type Permissao = {
  role: Role
  userId: string | null
  carregando: boolean
  isSuperAdmin: boolean
  isTesoureiro: boolean
  podeTesouraria: boolean
  podeDocumentos: boolean
  podeReunioesRelatorios: boolean
  isAdmin: boolean
  isUser: boolean
}

const PermissaoContext = createContext<Permissao | null>(null)

function derivar(role: Role, userId: string | null, carregando: boolean): Permissao {
  return {
    role,
    userId,
    carregando,
    isSuperAdmin: role === 'SUPER_ADMIN',
    isTesoureiro: role === 'TESOUREIRO',
    podeTesouraria: role === 'SUPER_ADMIN' || role === 'TESOUREIRO',
    podeDocumentos: role === 'SUPER_ADMIN' || role === 'ADMIN',
    podeReunioesRelatorios: role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'TESOUREIRO',
    isAdmin: role === 'ADMIN' || role === 'SUPER_ADMIN' || role === 'TESOUREIRO',
    isUser: role === 'USER',
  }
}

export function PermissaoProvider({
  roleInicial,
  userIdInicial,
  children,
}: {
  roleInicial: Role
  userIdInicial: string | null
  children: ReactNode
}) {
  const jaConhecida = roleInicial != null
  const [role, setRole] = useState<Role>(roleInicial)
  const [userId, setUserId] = useState<string | null>(userIdInicial)
  const [carregando, setCarregando] = useState(!jaConhecida)

  useEffect(() => {
    if (jaConhecida) return

    const supabase = createClient()

    async function carregar() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setCarregando(false)
        return
      }

      setUserId(user.id)

      const { data } = await supabase
        .from('perfis')
        .select('role')
        .eq('id', user.id)
        .single()

      setRole(roleDe(data?.role) ?? 'USER')
      setCarregando(false)
    }

    void carregar()
  }, [jaConhecida])

  const valor = useMemo(
    () => derivar(role, userId, carregando),
    [role, userId, carregando],
  )

  return <PermissaoContext.Provider value={valor}>{children}</PermissaoContext.Provider>
}

export function usePermissao() {
  const ctx = useContext(PermissaoContext)
  if (!ctx) {
    throw new Error('usePermissao deve ser usado dentro de PermissaoProvider')
  }
  return ctx
}
