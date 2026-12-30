-- The owner-only limiter is the sole data path, even if API grants change.
create policy "No client access to guard keys" on cq_guard.keys
  as restrictive for all to public using (false) with check (false);
create policy "No client access to traffic counters" on cq_guard.counters
  as restrictive for all to public using (false) with check (false);
