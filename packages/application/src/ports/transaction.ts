import type { MatchEventStore, Outbox } from "@da-hai-re-play/domain";

/** Ports available inside one transaction (event + outbox are atomic). */
export interface TransactionalPorts {
  readonly events: MatchEventStore;
  readonly outbox: Outbox;
}

export interface TransactionRunner {
  run<T>(work: (ports: TransactionalPorts) => Promise<T>): Promise<T>;
}
