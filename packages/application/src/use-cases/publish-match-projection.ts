import type { MatchEvent } from "@da-hai-re-play/domain";

/** Port: publish the public (viewer-facing) projection of a match. */
export interface MatchProjectionPublisher {
  publish(event: MatchEvent): Promise<void>;
}

/** Placeholder use case driven by the worker (Pub/Sub consumer). */
export async function publishMatchProjection(
  publisher: MatchProjectionPublisher,
  event: MatchEvent,
): Promise<void> {
  await publisher.publish(event);
}
