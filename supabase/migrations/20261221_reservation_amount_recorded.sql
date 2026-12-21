-- Marks reservations whose money fields were entered by staff.
-- iCal sync only knows dates, so it never writes amounts and never touches this flag.
ALTER TABLE public.reservations
  ADD COLUMN IF NOT EXISTS amount_recorded BOOLEAN NOT NULL DEFAULT FALSE;

-- Everything not created by iCal sync was typed in by staff.
UPDATE public.reservations SET amount_recorded = TRUE WHERE id NOT LIKE 'SYNC-%';
