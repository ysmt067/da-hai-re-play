import type { MatchProjectionPublisher } from "@da-hai-re-play/application";
import type { MatchEvent } from "@da-hai-re-play/domain";

export interface FirestoreMatchProjectionConfig {
  readonly projectId: string;
  readonly databaseId: string;
}

/** Placeholder: writes the public viewer-facing projection to Firestore. */
export class FirestoreMatchProjection implements MatchProjectionPublisher {
  constructor(private readonly config: FirestoreMatchProjectionConfig) {}

  async publish(_event: MatchEvent): Promise<void> {
    void this.config;
    throw new Error("FirestoreMatchProjection.publish: not implemented yet");
  }
}
