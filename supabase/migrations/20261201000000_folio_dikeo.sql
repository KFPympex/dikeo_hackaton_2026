-- =====================================================================
-- Cambio de nombre: Alza la Voz → Dikeo
-- Los folios nuevos usan el prefijo DKO- (ej. DKO-2026-00042-A3F9).
-- Los reportes ya creados conservan su folio ALV-… y se pueden seguir
-- consultando sin problema (la consulta es por folio exacto).
-- =====================================================================
alter table public.reports
  alter column folio set default (
    'DKO-' || to_char(now(), 'YYYY') || '-' ||
    lpad(nextval('public.report_folio_seq')::text, 5, '0') || '-' ||
    upper(substr(md5(gen_random_uuid()::text), 1, 4))
  );
