-- =====================================================================
-- ALZA LA VOZ · Datos semilla
--
-- ⚠️ PAREJA D, IMPORTANTE:
--   * Los artículos tienen `verificado = false`. Antes de la demo,
--     abran cada `url_fuente`, confirmen que el artículo dice lo que el
--     resumen explica, peguen el texto en `texto_oficial`, pongan
--     `fecha_consulta` y cambien `verificado` a true.
--   * Las instituciones tienen `es_demo = true` y coordenadas
--     APROXIMADAS. Reemplácenlas con datos reales de su estado
--     (dirección, teléfono, horario) y marquen es_demo = false.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Corpus legal (resúmenes en lenguaje sencillo, POR VERIFICAR)
-- ---------------------------------------------------------------------
insert into public.legal_articles (categoria, ley, articulo, resumen, url_fuente) values
-- Corrupción
('corrupcion', 'Constitución Política de los Estados Unidos Mexicanos', '109',
 'Los servidores públicos que cometan actos de corrupción pueden ser sancionados administrativa y penalmente.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),
('corrupcion', 'Código Penal Federal', '222',
 'Comete cohecho el servidor público que pide o recibe dinero o favores por hacer o dejar de hacer algo de su trabajo, y también quien se lo ofrece.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPF.pdf'),
('corrupcion', 'Ley General de Responsabilidades Administrativas', '52',
 'Pedir o aceptar beneficios indebidos por parte de un servidor público (cohecho) es una falta administrativa grave.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGRA.pdf'),

-- Abuso de autoridad
('abuso_autoridad', 'Constitución Política de los Estados Unidos Mexicanos', '16',
 'Nadie puede ser molestado en su persona, familia o pertenencias sin una orden escrita de autoridad competente que explique el motivo legal.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),
('abuso_autoridad', 'Constitución Política de los Estados Unidos Mexicanos', '19',
 'Cualquier maltrato durante una detención es un abuso que debe ser corregido y sancionado.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),
('abuso_autoridad', 'Constitución Política de los Estados Unidos Mexicanos', '20, apartado B',
 'Si te detienen, tienes derecho a que te digan de qué se te acusa, a guardar silencio y a tener un defensor.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),

-- Violencia
('violencia', 'Ley General de los Derechos de Niñas, Niños y Adolescentes', '46',
 'Niñas, niños y adolescentes tienen derecho a vivir una vida libre de toda forma de violencia.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGDNNA.pdf'),
('violencia', 'Ley General de los Derechos de Niñas, Niños y Adolescentes', '47',
 'Las autoridades están obligadas a prevenir, atender y sancionar la violencia contra niñas, niños y adolescentes.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGDNNA.pdf'),

-- Acoso escolar
('acoso_escolar', 'Constitución Política de los Estados Unidos Mexicanos', '3',
 'Tienes derecho a la educación, y esta debe respetar tu dignidad y promover la convivencia sin violencia.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),
('acoso_escolar', 'Ley General de los Derechos de Niñas, Niños y Adolescentes', '59',
 'Las autoridades educativas deben crear mecanismos para prevenir, atender y sancionar el acoso o la violencia escolar.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGDNNA.pdf'),
('acoso_escolar', 'Ley General de los Derechos de Niñas, Niños y Adolescentes', '46',
 'Tienes derecho a vivir una vida libre de violencia, también dentro de la escuela.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGDNNA.pdf'),

-- Discriminación
('discriminacion', 'Constitución Política de los Estados Unidos Mexicanos', '1',
 'Está prohibida toda discriminación por origen, género, edad, discapacidad, condición social, religión, preferencias o cualquier otra que afecte tu dignidad.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),
('discriminacion', 'Ley General de los Derechos de Niñas, Niños y Adolescentes', '39',
 'Niñas, niños y adolescentes tienen derecho a no ser discriminados por ninguna razón.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LGDNNA.pdf'),
('discriminacion', 'Ley Federal para Prevenir y Eliminar la Discriminación', '1',
 'Define qué es discriminación: cualquier trato que, sin justificación, te excluya o limite tus derechos.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPED.pdf'),

-- Problema comunitario
('problema_comunitario', 'Constitución Política de los Estados Unidos Mexicanos', '8',
 'Derecho de petición: puedes hacer peticiones por escrito y de forma respetuosa a las autoridades, y deben responderte.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),
('problema_comunitario', 'Constitución Política de los Estados Unidos Mexicanos', '6',
 'Tienes derecho a acceder a la información pública, por ejemplo, en qué gasta tu municipio.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),
('problema_comunitario', 'Constitución Política de los Estados Unidos Mexicanos', '115',
 'Los municipios son responsables de servicios como agua, alumbrado, limpia, calles, parques y seguridad pública.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf'),

-- Sugerencia
('sugerencia', 'Constitución Política de los Estados Unidos Mexicanos', '8',
 'Puedes presentar propuestas y peticiones por escrito a las autoridades y tienen que responderte.',
 'https://www.diputados.gob.mx/LeyesBiblio/pdf/CPEUM.pdf');

-- ---------------------------------------------------------------------
-- Instituciones (DEMOSTRATIVAS: coordenadas aproximadas, sin verificar)
-- ---------------------------------------------------------------------
insert into public.institutions (nombre, tipo, temas, estado_mx, municipio, lat, lng, url, es_demo, fuente) values
('Comisión Nacional de los Derechos Humanos (CNDH)', 'derechos_humanos',
 '{abuso_autoridad,discriminacion,violencia}', 'Nacional', 'Ciudad de México', 19.3045, -99.2087,
 'https://www.cndh.org.mx', true, 'Pendiente de verificar'),
('Consejo Nacional para Prevenir la Discriminación (CONAPRED)', 'derechos_humanos',
 '{discriminacion}', 'Nacional', 'Ciudad de México', 19.4270, -99.1677,
 'https://www.conapred.org.mx', true, 'Pendiente de verificar'),
('Fiscalía General de la República (FGR)', 'justicia',
 '{corrupcion,violencia,abuso_autoridad}', 'Nacional', 'Ciudad de México', 19.4400, -99.1530,
 'https://www.gob.mx/fgr', true, 'Pendiente de verificar'),
('Sistema Nacional de Protección de Niñas, Niños y Adolescentes (SIPINNA)', 'proteccion_infancia',
 '{violencia,acoso_escolar}', 'Nacional', 'Ciudad de México', 19.4180, -99.1630,
 'https://www.gob.mx/sipinna', true, 'Pendiente de verificar'),
('Secretaría Anticorrupción y Buen Gobierno', 'anticorrupcion',
 '{corrupcion}', 'Nacional', 'Ciudad de México', 19.3600, -99.1830,
 null, true, 'Pendiente de verificar'),
-- Locales de EJEMPLO: reemplazar por las de su estado
('Comisión Estatal de Derechos Humanos (ejemplo)', 'derechos_humanos',
 '{abuso_autoridad,discriminacion,violencia,acoso_escolar}', 'Ciudad de México', 'Benito Juárez', 19.3800, -99.1600,
 null, true, 'Dato de ejemplo'),
('Centro de Mediación Comunitaria (ejemplo)', 'mediacion',
 '{problema_comunitario,acoso_escolar}', 'Ciudad de México', 'Coyoacán', 19.3500, -99.1620,
 null, true, 'Dato de ejemplo'),
('DIF Municipal · Procuraduría de Protección (ejemplo)', 'proteccion_infancia',
 '{violencia,acoso_escolar}', 'Ciudad de México', 'Iztapalapa', 19.3570, -99.0930,
 null, true, 'Dato de ejemplo'),
('Centro Comunitario Juvenil (ejemplo)', 'apoyo_comunitario',
 '{problema_comunitario,discriminacion}', 'Ciudad de México', 'Cuauhtémoc', 19.4330, -99.1410,
 null, true, 'Dato de ejemplo');

-- ---------------------------------------------------------------------
-- Reportes de demostración (para que el panel admin no esté vacío)
-- ---------------------------------------------------------------------
with nuevos as (
  insert into public.reports (folio, categoria, descripcion, estado_mx, municipio, es_anonimo, estado) values
  ('DKO-2026-00001-DEMO', 'corrupcion',
   'En la oficina de trámites del municipio nos dijeron que si no dábamos una "cooperación" no nos entregaban el documento.',
   'Ciudad de México', 'Coyoacán', true, 'canalizado'),
  ('DKO-2026-00002-DEMO', 'problema_comunitario',
   'Las luminarias del parque de la colonia llevan meses apagadas y en la noche es inseguro pasar por ahí.',
   'Ciudad de México', 'Iztapalapa', true, 'en_seguimiento'),
  ('DKO-2026-00003-DEMO', 'acoso_escolar',
   'En mi secundaria un grupo graba a un compañero y sube videos burlándose de él. Ya se le dijo a un maestro y no pasó nada.',
   'Ciudad de México', 'Benito Juárez', true, 'en_revision'),
  ('DKO-2026-00004-DEMO', 'sugerencia',
   'Proponemos que la biblioteca pública abra los sábados para que los estudiantes podamos estudiar ahí.',
   'Ciudad de México', 'Cuauhtémoc', true, 'concluido'),
  ('DKO-2026-00005-DEMO', 'abuso_autoridad',
   'Unos policías nos revisaron las mochilas en la salida del metro sin decirnos el motivo y nos amenazaron con llevarnos.',
   'Ciudad de México', 'Cuauhtémoc', true, 'recibido')
  returning id, folio, estado
)
-- Historial con fechas escalonadas para que se vea en orden
insert into public.report_status_history (report_id, estado, nota_publica, created_at)
select id, 'recibido'::public.report_status, 'Tu reporte fue recibido. Lo revisaremos pronto.', now() - interval '5 days' from nuevos
union all
select id, 'en_revision', 'Estamos revisando la información.', now() - interval '4 days' from nuevos where estado <> 'recibido'
union all
select id, 'canalizado', 'Se canalizó a la institución correspondiente.', now() - interval '3 days' from nuevos where estado in ('canalizado', 'en_seguimiento', 'concluido')
union all
select id, 'en_seguimiento', 'La institución está dando seguimiento.', now() - interval '2 days' from nuevos where estado in ('en_seguimiento', 'concluido')
union all
select id, 'concluido', 'Gracias por tu propuesta. Se envió al área de cultura del municipio.', now() - interval '1 day' from nuevos where estado = 'concluido';

-- ---------------------------------------------------------------------
-- Para hacer admin a alguien (después de que se registre en la app):
--   update public.profiles set role = 'admin'
--   where id = (select id from auth.users where email = 'correo@ejemplo.com');
-- ---------------------------------------------------------------------
