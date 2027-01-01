# SPEC 13 — Demos interactivas de servicios

> **Status:** Implemented
> **Date:** 2026-12-30
> **Objective:** Permitir que cualquier cliente pruebe un ejemplo del entregable de cada servicio antes de solicitar presupuesto.

## Alcance y decisiones

El usuario eligió páginas independientes («1»), pidió la implementación de la propuesta («implementalo») y confirmó Build («sí, procede»). Especificación única en este documento, según su instrucción «sin openspec». Se toma la opción recomendada de cuatro experiencias nuevas de un mismo negocio ficticio de reservas, concretado como el estudio fotográfico Lumen.

En cada ficha se añade «Ver demo» junto a la reserva. Se abre en la misma pestaña bajo la URL localizada de la ficha con el sufijo `/demo`. Cada demo incluye instrucciones, aviso de simulación, reinicio, regreso y contratación con el servicio preseleccionado. Se conserva el diseño editorial, el selector de idioma y el tema del sitio.

## Criterios de aceptación y escenarios

- [x] REQ-001 · Las cuatro fichas incluyen «Ver demo» y conservan la contratación y el correo.
- [x] REQ-002 · Cada página independiente admite entrada directa, con título, canonical y alternates propios y entrada en sitemap. Las combinaciones de slug e idioma no válidas muestran 404.
- [x] REQ-003 · Auditoría. El visitante consulta el resumen, puntuaciones y Core Web Vitals simuladas, selecciona un problema, compara evidencia y solución visual y en código, y ve prioridad, esfuerzo, impacto y plan de 30, 60 y 90 días.
- [x] REQ-004 · Design System. Al modificar tokens cambian los componentes y la pantalla de reserva. Permite explorar paleta, tipo, espacio, radios, temas, botones, campos, selectores, tarjetas, tablas, modal, estados y guía de accesibilidad.
- [x] REQ-005 · IA y automatización. Al ejecutar solicitudes simuladas se extraen datos, consulta disponibilidad y prepara la respuesta. Hay diagrama, registro, control humano, actualización simulada, recuperación de errores y estimación ilustrativa del ahorro.
- [x] REQ-006 · Full stack. Desde cliente se consultan horas y se crean, modifican y cancelan reservas. Administración permite aprobar, ver indicadores y gestionar clientes y disponibilidad con permisos simulados. Una aprobación se refleja al volver a cliente.
- [x] REQ-007 · Reiniciar restaura el ejemplo original en las cuatro experiencias.
- [x] REQ-008 · Interfaz y navegación completas en ES y EN. El cambio de idioma mantiene la demo equivalente.
- [x] REQ-009 · Volver lleva a la ficha correcta y contratar abre contacto con el paquete preseleccionado.
- [x] REQ-010 · Acceso público, aviso de simulación y datos ficticios locales sin escrituras remotas.
- [x] REQ-011 · Recorridos con teclado, foco visible, ambos temas, movimiento reducido, móvil a 375 px y escritorio a 1440 px, sin desbordamiento horizontal.
- [x] REQ-012 · Las cinco demos actuales siguen operativas.
- [x] REQ-013 · Ampliación solicitada durante la implementación («404»). Una dirección inexistente muestra una página 404 con navegación al inicio, servicios, demos y blog. Conserva el idioma de la ruta y el tema del sitio y devuelve HTTP 404.

## Diseño y riesgos

Next.js App Router. Las rutas localizadas bajo servicios y services comparten la resolución de paquete y el marco de la demo. Cada experiencia vive en `app/[locale]/_components/service-demos/` con estado local aislado y carga separada. Reutilizar `services-paths.ts`, `service-packages.ts`, `seo.ts` y los componentes de la ficha. Sin añadir dependencias, modificar precios, autenticación ni conectar servicios externos, IA real, correo, pagos o Supabase. Los controles móviles se reorganizan y los resultados se etiquetan como simulaciones para evitar confusión.

## Plan, pruebas y trazabilidad

| Requisitos | Tareas | Pruebas | Verificación |
|---|---|---|---|
| REQ-001–002 | TASK-001 rutas y botones, TASK-002 marco común | TEST-001 navegación y rutas | VERIFY-PASS · `service-packages.test.tsx`, `service-routes.test.ts`, `seo.test.ts` y ocho rutas públicas en el sitemap |
| REQ-003 | TASK-003 informe | TEST-002 exploración | VERIFY-PASS · `service-reports.test.tsx` comprueba el código, la prioridad y el impacto de cada hallazgo |
| REQ-004 | TASK-004 biblioteca | TEST-003 propagación de tokens | VERIFY-PASS · `design-demo.test.tsx` y `service-demos.spec.ts` comprueban estados, cambios de color y diálogo |
| REQ-005 | TASK-005 automatización | TEST-004 ejecución y errores | VERIFY-PASS · `service-reports.test.tsx` cubre desconexión, recuperación, conflicto y revisión humana |
| REQ-006 | TASK-006 aplicación | TEST-005 reservas y administración | VERIFY-PASS · `booking-demo.test.tsx` cubre cambios, cancelación, permisos, ocupación e ingresos |
| REQ-007 | TASK-002–006 reinicio | TEST-006 restauración | VERIFY-PASS · `service-demos.spec.ts` reinicia las cuatro demos tras interactuar |
| REQ-008–009 | TASK-007 idioma, SEO y contratación | TEST-007 idioma y reserva | VERIFY-PASS · `service-packages.test.ts` y `service-demos.spec.ts` comprueban el cambio de idioma, la vuelta a la ficha y los cuatro valores del formulario |
| REQ-010 | TASK-003–006 simulaciones | TEST-008 ausencia de escrituras remotas | VERIFY-PASS · Estado local en las cuatro experiencias y ninguna escritura a Supabase observada en `service-demos.spec.ts` |
| REQ-011 | TASK-008 accesibilidad, responsive y rendimiento | TEST-009 teclado y vistas | VERIFY-PASS · `service-demos.spec.ts` en Chromium y Firefox, 375 y 1440 px, ambos temas, teclado y movimiento reducido |
| REQ-012 | TASK-009 regresión | TEST-010 demos anteriores | VERIFY-PASS · `demo-flows.spec.ts` recorre las cinco demos públicas en los cuatro perfiles |
| REQ-013 | TASK-010 página de error y respuesta HTTP previa al streaming | TEST-011 URL inexistentes, idiomas, enlaces y móvil | VERIFY-PASS · `not-found.spec.ts` comprueba HTTP 404, idioma, tema guardado y enlaces en los cuatro perfiles |

Comprobaciones previstas con `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm test:e2e` usando Supabase local. Cierre tras verificación independiente.

Verificación independiente: 2027-01-01 · sin OpenSpec (solicitado) · APPROVED · 13/13 criterios en PASS.
