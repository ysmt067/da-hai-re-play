export type Role = "match-recorder" | "spectator";

export interface Principal {
  /** 内部ユーザーID。Firebase UID をそのまま主キーにしない。 */
  readonly userId: string;
  readonly roles: readonly Role[];
}

export function hasRole(principal: Principal, role: Role): boolean {
  return principal.roles.includes(role);
}
