import type { Principal } from "./principal.js";

/** Only operators (and admins) may input match events. Viewers are read-only. */
export function canOperateMatch(principal: Principal): boolean {
  return principal.roles.includes("operator") || principal.roles.includes("admin");
}

export function canViewMatch(_principal: Principal): boolean {
  return true;
}
