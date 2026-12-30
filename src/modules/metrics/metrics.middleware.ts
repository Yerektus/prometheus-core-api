import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { MetricsService } from './metrics.service';

function getRoutePath(route: unknown): string | undefined {
  if (typeof route !== 'object' || route === null || !('path' in route)) {
    return undefined;
  }

  return typeof route.path === 'string' ? route.path : undefined;
}

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  constructor(private readonly metrics: MetricsService) {}

  use(request: Request, response: Response, next: NextFunction): void {
    if (request.path.endsWith('/metrics')) {
      next();
      return;
    }

    const startedAt = process.hrtime.bigint();

    response.once('finish', () => {
      const routePath = getRoutePath(request.route);
      const route =
        typeof routePath === 'string'
          ? `${request.baseUrl}${routePath}`
          : 'unmatched';
      const durationSeconds =
        Number(process.hrtime.bigint() - startedAt) / 1_000_000_000;

      this.metrics.recordRequest(
        request.method,
        route,
        response.statusCode,
        durationSeconds,
      );
    });

    next();
  }
}
