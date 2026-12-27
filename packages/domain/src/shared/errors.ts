export class DomainError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}
export class ForbiddenError extends DomainError {
  constructor(message = "forbidden") {
    super("forbidden", message);
    this.name = "ForbiddenError";
  }
}
export class InvalidTransitionError extends DomainError {
  constructor(message: string) {
    super("invalid-transition", message);
    this.name = "InvalidTransitionError";
  }
}
