import type { IncomingMessage, ServerResponse } from 'node:http';

export function createUnifiedApiMiddleware(
  env?: Record<string, string>
): (req: IncomingMessage, res: ServerResponse, next?: () => void) => Promise<unknown>;

