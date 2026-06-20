
ALTER TABLE public.firms
  ADD COLUMN allocation_pct numeric NOT NULL DEFAULT 5,
  ADD COLUMN opportunity_aum bigint NOT NULL DEFAULT 0,
  ADD COLUMN opportunity_aum_display text NOT NULL DEFAULT '';

ALTER TABLE public.clients
  ADD COLUMN allocation_pct numeric NOT NULL DEFAULT 5,
  ADD COLUMN opportunity_aum bigint NOT NULL DEFAULT 0,
  ADD COLUMN opportunity_aum_display text NOT NULL DEFAULT '';

ALTER TABLE public.family_offices
  ADD COLUMN allocation_pct numeric NOT NULL DEFAULT 5,
  ADD COLUMN opportunity_aum bigint NOT NULL DEFAULT 0,
  ADD COLUMN opportunity_aum_display text NOT NULL DEFAULT '';
