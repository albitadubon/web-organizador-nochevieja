# Plan

El agente trabaja una fase cada vez y marca las casillas al cerrarla.

## Fase 0 · Esqueleto

**Objetivo:** una versión mínima que se abre y funciona con navegación por iconos.

**Tareas:**
- [x] Crear la estructura mínima con HTML + JavaScript + Tailwind CSS (CDN).
- [x] Mostrar una primera pantalla *mobile-first* con el nombre de la app y los 4 iconos principales: Participantes, Cuentas, Pádel y Gincana.
- [x] Configurar `.env.example` con las variables de Supabase.
- [x] Evolucionar el diseño a **THE MIDNIGHT CLUB — NYE 2026** (negro berenjena, burdeos, cromado, countdown LED, cassette playlist, dress code, predicciones 2027, sorpresas y apartado de **Sugerencias**).

**Pruebas:**
- Una prueba automática comprueba que la app se sirve correctamente, muestra su nombre y los 4 iconos principales.

**Hecho cuando:** la app se abre sin errores, se ven los 4 apartados y todas las pruebas pasan.

## Fase 1 · Participantes

**Objetivo:** gestionar la lista de amigos con su disponibilidad, cuentas y nivel de pádel.

**Tareas:**
- [x] Modelo de participante y estado inicial con `ALBITA` y `TETA` por defecto.
- [x] Pantalla de lista de participantes con avatar (foto o emoji) e indicador de cuándo vienen.
- [x] Ficha editable al hacer clic: horario (`mañana`/`tarde`/`todo`), dormir (`sí`/`no`), cuentas (`bbq`, `picoteo`, `cena`, `alcohol`, `cervezas y vino`), pádel (`sí`/`no`) y nivel (`bajo`/`medio`/`alto`).
- [x] Botón para añadir nuevos participantes.
- [x] Eliminar participantes desde su ficha, con confirmación y sincronización de la lista.

**Pruebas:**
- Pruebas unitarias de creación/edición y valores por defecto de `ALBITA` y `TETA`.
- Prueba E2E de añadir y editar un participante.
- Prueba de eliminación confirmada de un participante.

**Hecho cuando:** se pueden ver, añadir y editar participantes y todas las pruebas pasan.

## Fase 2 · Cuentas (tipo Tricount)

**Objetivo:** repartir tickets por líneas/categorías entre participantes y calcular pagos mínimos.

**Tareas:**
- [x] Lógica pura de reparto por categoría y algoritmo de simplificación de deudas (pagos mínimos).
- [x] Formulario de ticket: pagador, líneas con importe y categoría (conectado a las categorías de cada participante), y opción de pegar texto escaneado o adjuntar foto.
- [x] Vista de balances por persona, pagos recomendados y botón para registrar un pago realizado.

**Pruebas:**
- Pruebas unitarias del reparto por categorías y simplificación de deudas.
- Prueba E2E de añadir un ticket dividido y verificar el balance resultante.

**Hecho cuando:** los cálculos cuadran con las reglas de participantes y todas las pruebas pasan.

## Fase 3 · Torneo de Pádel (Americano)

**Objetivo:** organizar un americano en 1 pista con parejas compensadas y puntuación estándar.

**Tareas:**
- [x] Algoritmo de emparejamiento compensado por nivel y rotación equitativa para 1 pista.
- [x] Pantalla de torneo: selección de jugadores apuntados, partido actual, marcador de puntos y clasificación general.

**Pruebas:**
- Pruebas unitarias del algoritmo (mismo número de partidos por jugador y parejas compensadas).
- Prueba E2E de crear torneo y anotar resultado de un partido.

**Hecho cuando:** se genera el americano, se puntúa y se actualiza la clasificación sin errores.

## Fase 4 · Gincana para adultos

**Objetivo:** crear grupos aleatorios, mostrar pruebas para adultos y llevar la puntuación.

**Tareas:**
- [x] Generador de grupos aleatorios a partir de los participantes.
- [x] Lista precargada de juegos/pruebas para adultos (con opción de añadir/editar) y marcador por equipos.

**Pruebas:**
- Pruebas unitarias del generador de grupos aleatorios y suma de puntuaciones.
- Prueba E2E de generar grupos y sumar puntos a un equipo.

**Hecho cuando:** los grupos se generan, los juegos se muestran y el marcador funciona.

## Fase 5 · Sincronización en tiempo real (Supabase)

**Objetivo:** que todos los amigos vean y editen los datos desde su móvil al instante.

**Tareas:**
- [ ] Conectar participantes, tickets, pádel y gincana a Supabase (Postgres + Realtime + Storage para fotos).
- [ ] Acceso por código/enlace de sala sin contraseñas.

**Pruebas:**
- [ ] Pruebas de integración/E2E verificando persistencia y carga de datos.

**Hecho cuando:** todo se guarda y sincroniza entre dispositivos. Falta configurar un proyecto y verificar dos dispositivos.

## Fase 6 · Sala compartida, lista de compra y revisión

**Objetivo:** reparar la sincronización entre móviles, añadir la lista compartida y revisar las funciones existentes.

**Tareas:**
- [ ] Guardar y escuchar cambios de participantes, tickets/pagos, pádel, gincana y sugerencias en Supabase por sala.
- [ ] Añadir lista de compra sincronizada en BBQ, cena, bebida dura y bebida blanda, con productos marcables sin desaparecer.
- [ ] Permitir borrar sugerencias.
- [ ] Preparar configuración de Supabase para el build de Netlify sin incluir `.env` en el sitio publicado.
- [ ] Añadir pruebas para la sincronización, lista y borrado; ejecutar la batería completa y revisar el flujo en navegador.

**Hecho cuando:** los cambios se ven entre móviles en la misma sala, la lista conserva productos marcados y todas las comprobaciones pasan.
