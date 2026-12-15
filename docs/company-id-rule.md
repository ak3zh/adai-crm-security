# Rule: the company ID comes only from the session (control C1, risk R1)

1. A controller never reads a company ID from the URL, the query string or the request body.
2. The company ID is set once, by `CompanyGuard`, from the session, and read only with the `@CompanyId()` decorator.
3. `CompanyGuard` is registered globally (`APP_GUARD`). An endpoint without it must be marked `@Public()` and must not return company data.
4. Every query is filtered by the company ID. Another company's record is answered with 404, the same as a record that does not exist.
5. Every endpoint has one allowed and one denied cross-company test in `backend/test/company-isolation.spec.ts`. CI fails if a registered route has no passing denied test (KPI K1).

Owner: Artem Zherebenko. Reviewed by: Nurali Nursultanov.
