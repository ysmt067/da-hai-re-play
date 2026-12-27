import type { NextFunction, Request, Response } from "express";
import type { IdentityVerifier, Principal, UserDirectory } from "@da-hai-re-play/domain";

export interface AuthenticatedRequest extends Request {
  principal?: Principal;
}

/**
 * Authentication entry point: verify credential -> VerifiedIdentity ->
 * internal Principal. Authorization itself lives in domain policy.
 */
export function authentication(deps: { verifier: IdentityVerifier; users: UserDirectory }) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const header = req.header("authorization");
    if (!header?.startsWith("Bearer ")) {
      res.status(401).json({ error: { code: "unauthenticated", message: "missing bearer token" } });
      return;
    }
    try {
      const identity = await deps.verifier.verify(header.slice("Bearer ".length));
      const principal = await deps.users.findPrincipal(identity);
      if (!principal) {
        res.status(403).json({ error: { code: "forbidden", message: "unknown user" } });
        return;
      }
      req.principal = principal;
      next();
    } catch {
      res.status(401).json({ error: { code: "unauthenticated", message: "invalid credential" } });
    }
  };
}
