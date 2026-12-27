import type { EventId, MatchId } from "../shared/ids.js";

/**
 * Match events are the source of truth. Corrections are appended as new
 * events; past events are never rewritten.
 */
interface BaseEvent {
  readonly eventId: EventId;
  readonly matchId: MatchId;
  readonly seq: number;
  readonly occurredAt: string; // ISO 8601, supplied by the caller (Clock port)
}

export interface MatchStartedEvent extends BaseEvent {
  readonly type: "match-started";
}

export interface ScoreRecordedEvent extends BaseEvent {
  readonly type: "score-recorded";
  readonly scores: readonly number[];
}

export interface EventCorrectedEvent extends BaseEvent {
  readonly type: "event-corrected";
  readonly correctsEventId: EventId;
  readonly reason: string;
}

export type MatchEvent = MatchStartedEvent | ScoreRecordedEvent | EventCorrectedEvent;
