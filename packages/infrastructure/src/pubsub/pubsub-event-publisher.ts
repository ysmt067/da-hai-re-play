import type { MatchEvent } from "@da-hai-re-play/domain";

export interface PubSubEventPublisherConfig {
  readonly projectId: string;
  readonly topic: string;
}

/** Placeholder: publishes match events (ordering key = matchId). */
export class PubSubEventPublisher {
  constructor(private readonly config: PubSubEventPublisherConfig) {}

  async publish(_event: MatchEvent): Promise<void> {
    void this.config;
    throw new Error("PubSubEventPublisher.publish: not implemented yet");
  }
}
