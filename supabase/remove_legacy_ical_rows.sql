-- One-time cleanup of iCal rows saved under the old position-based ids
-- (SYNC-xxx-<number>). Those ids changed whenever a feed was reordered, which
-- left duplicates and cancelled bookings behind. New ids are SYNC-villa-N-<feed>-<uid>.
--
-- Kept out of migrations/ on purpose: Supabase runs that folder on every merge to main,
-- and this permanently deletes rows, so a person must preview and run it.
--
-- Run AFTER deploying the new sync AND pressing "Sinkronkan sekarang" once, so the current
-- bookings already exist under their new ids. It deletes nothing until they do.
-- Rows with an amount typed in by staff are never touched.
--
-- Preview first: replace "DELETE FROM public.reservations r" with
-- "SELECT * FROM public.reservations r".
DELETE FROM public.reservations r
WHERE r.id ~ '^SYNC-[A-Za-z0-9]+-[0-9]+$'
  AND NOT r.amount_recorded
  AND EXISTS (
    SELECT 1 FROM public.reservations n
    WHERE n.property_id = r.property_id AND n.id LIKE 'SYNC-villa-%'
  )
  AND (
    -- Host blocks, and stays not finished yet: the new sync owns these now.
    r.status = 'Blocked'
    OR r.check_out > CURRENT_DATE
    -- Finished stays are history: keep one row of each, drop the copies.
    OR EXISTS (
      SELECT 1 FROM public.reservations d
      WHERE d.id ~ '^SYNC-[A-Za-z0-9]+-[0-9]+$'
        AND d.property_id = r.property_id
        AND d.check_in = r.check_in
        AND d.check_out = r.check_out
        AND d.status = r.status
        AND (d.amount_recorded, d.created_at, d.id) > (r.amount_recorded, r.created_at, r.id)
    )
  );
