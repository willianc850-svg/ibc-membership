export type Role = "SUPER_ADMIN" | "ADMIN" | "TESOUREIRO" | "USER" | null;

const ROLES: Exclude<Role, null>[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "TESOUREIRO",
  "USER",
];

export function roleDe(valor: string | null | undefined): Role {
  if (valor && ROLES.includes(valor as Exclude<Role, null>))
    return valor as Role;
  return null;
}
