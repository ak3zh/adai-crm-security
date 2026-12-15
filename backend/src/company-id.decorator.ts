import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** The only way a controller gets a company ID: from the session, set by CompanyGuard. */
export const CompanyId = createParamDecorator((_: unknown, ctx: ExecutionContext): string => {
  return ctx.switchToHttp().getRequest().companyId;
});
