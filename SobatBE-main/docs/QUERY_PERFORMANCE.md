# Query performance (development)

## Verification

After applying migrations, verify the important access paths with `EXPLAIN`:

```sql
EXPLAIN SELECT id, website_id, page_id, type, title, subtitle, content,
  settings, hidden, sort_order, created_at, updated_at
FROM website_sections
WHERE website_id = 1 AND hidden = 0
ORDER BY sort_order;

EXPLAIN SELECT id, user_id, school_id, website_id, actor, actor_email,
  role, action, type, details, ip_address, user_agent, created_at
FROM activity_logs
WHERE school_id = 1
ORDER BY created_at DESC
LIMIT 100;
```

Use representative tenant IDs and realistic row counts. Check `key`, estimated `rows`,
and `Extra`; tenant-filtered list queries should not require a full table scan or filesort.

## Slow query log

Enable MySQL's slow query log only in a controlled development environment:

```sql
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 0.2;
```

Inspect the server's configured `slow_query_log_file`, then restore the previous settings
after profiling. Never log request bodies, section JSON, passwords, JWTs, or refresh tokens.

The public site endpoint is intentionally uncached for now. If production measurements
later show repeated public reads are a bottleneck, HTTP/application caching can be evaluated
without changing the database query contract.
