# Databases and row-level security

## Row-level security (Postgres, also Supabase)

A second wall: the database itself refuses other people's rows, also when a query forgets the `where`. The check in the code stays.

```sql
alter table invoices enable row level security;
alter table invoices force row level security;   -- the owner obeys too

create policy invoices_tenant on invoices for all
  using      (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid)
  with check (tenant_id = nullif(current_setting('app.tenant_id', true), '')::uuid);
```

- Superusers and `BYPASSRLS` roles always skip it, and the table owner does unless forced. The app connects as its own role that owns nothing and cannot bypass.
- `USING` is which rows you see or change; `WITH CHECK` is what a new or changed row may be. Writes need both.
- Permissive policies add up with OR: one loose policy opens the table. Use `as restrictive` for a rule that must always hold, such as the tenant.
- **Own backend with a connection pool** (Prisma, Drizzle, Eloquent, Doctrine): set the tenant inside the same transaction as the queries, `select set_config('app.tenant_id', $1, true)`. A session-wide `set` leaks to the next request. The value comes from the session, never from the request.
- Jobs and cron need the context too.
- Unique and foreign key checks ignore RLS and can reveal that a value exists: put the tenant in unique keys.
- Index the columns that policies filter on.
- Views: `security_invoker = true` (Postgres 15+). `security definer` functions: `set search_path = ''`, full names, not in an exposed schema.
- **Test it** as user A, user B and without a user, on read, insert, update and delete.

## Supabase on top of that

One policy per operation, with `to authenticated` or `to anon`. Write `(select auth.uid())`. Never add `or auth.uid() is null`. Rights data in `app_metadata`, not `user_metadata`.

## Without RLS (MySQL, MariaDB)

Common with DirectAdmin and Laravel hosting. Put the tenant filter in one place (a Laravel global scope, a Doctrine filter, a repository) and test it. Raw queries and jobs can go around it.

## Every database

- The app user has only the rights it needs; no `root`. Migrations use another account.
- Not reachable from the internet. Encrypted connection when it leaves the machine.
- Constraints in the database too: not null, unique, foreign key, check.
- Encrypted backups, restore tested.

Sources: https://www.postgresql.org/docs/current/ddl-rowsecurity.html, https://supabase.com/docs/guides/database/postgres/row-level-security
