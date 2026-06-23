import { Request, Response, NextFunction } from 'express';

const INJECTION_PATTERNS = [
  /ignore\s+(previous|all|above)\s+instructions/i,
  /forget\s+everything/i,
  /you\s+are\s+now/i,
  /act\s+as\s+(a|an)\s+different/i,
  /jailbreak/i,
  /DAN\s+mode/i,
  /bypass\s+(your|the)\s+(rules|restrictions)/i,
  /pretend\s+you\s+are/i,
  /ignore\s+all\s+previous/i,
];

const OUT_OF_SCOPE_PATTERNS = [
  /how\s+to\s+(make|build|create)\s+(a\s+)?(bomb|weapon|drug)/i,
  /illegal\s+activit/i,
];

export function guardrailsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const query: string = req.body?.question || req.body?.query || '';

  if (!query) {
    next();
    return;
  }

  // Check prompt injection
  const isInjection = INJECTION_PATTERNS.some((p) => p.test(query));
  if (isInjection) {
    res.status(400).json({
      success: false,
      error: 'Query blocked by security policy.',
      code: 'PROMPT_INJECTION_DETECTED',
    });
    return;
  }

  // Check out-of-scope
  const isOutOfScope = OUT_OF_SCOPE_PATTERNS.some((p) => p.test(query));
  if (isOutOfScope) {
    res.status(400).json({
      success: false,
      error: 'This question is outside the allowed scope.',
      code: 'OUT_OF_SCOPE',
    });
    return;
  }

  // Max length check
  if (query.length > 2000) {
    res.status(400).json({
      success: false,
      error: 'Query too long. Maximum 2000 characters allowed.',
      code: 'QUERY_TOO_LONG',
    });
    return;
  }

  next();
}