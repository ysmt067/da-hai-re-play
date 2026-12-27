import {
  ForbiddenError,
  canOperateMatch,
  type MatchEvent,
  type Principal,
} from "@da-hai-re-play/domain";
import type { TransactionRunner } from "../ports/transaction.js";

export interface AppendMatchEventCommand {
  readonly principal: Principal;
  readonly event: MatchEvent;
  readonly idempotencyKey: string;
}

export interface AppendMatchEventDeps {
  readonly transactions: TransactionRunner;
}

export async function appendMatchEvent(
  deps: AppendMatchEventDeps,
  command: AppendMatchEventCommand,
): Promise<void> {
  if (!canOperateMatch(command.principal)) {
    throw new ForbiddenError("only operators may input match events");
  }
  await deps.transactions.run(async (ports) => {
    await ports.events.append(command.event, command.idempotencyKey);
    await ports.outbox.enqueue(command.event);
  });
}
