import { CanActivate, ExecutionContext, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { findSession } from './session';

export const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

/**
 * C1 — company isolation. Registered once as a global guard (APP_GUARD), so every
 * endpoint gets it without anyone remembering to add it. It reads the company ID
 * from the session and puts it on the request; controllers read it only from there.
 */
@Injectable()
export class CompanyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest();
    const session = findSession(req.headers['authorization']);
    if (!session) throw new UnauthorizedException();
    req.companyId = session.companyId;
    req.session = session;
    return true;
  }
}
