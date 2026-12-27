declare const brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [brand]: B };
export type UserId = Brand<string, "UserId">;
export type MatchId = Brand<string, "MatchId">;
export type EventId = Brand<string, "EventId">;
export const asUserId = (v: string): UserId => v as UserId;
export const asMatchId = (v: string): MatchId => v as MatchId;
export const asEventId = (v: string): EventId => v as EventId;
