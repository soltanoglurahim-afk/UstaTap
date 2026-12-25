-- Only private.consume_ai_quota touches this table; say so explicitly.
create policy "no direct access" on private.ai_usage for all using (false) with check (false);
