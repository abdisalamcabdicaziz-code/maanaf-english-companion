ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS completed_packs JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS passed_levels TEXT[] NOT NULL DEFAULT '{}'::text[];

COMMENT ON COLUMN public.profiles.completed_packs IS 'MAANAF completed daily lesson pack dates grouped by CEFR level.';
COMMENT ON COLUMN public.profiles.passed_levels IS 'MAANAF CEFR levels whose mastery exam score reached at least 80%.';