# Información del proyecto

## Qué es
Una web app *mobile-first* para organizar un día entero de plan con amigos: gestión de participantes, reparto de gastos tipo Tricount por categorías, torneo de pádel americano (1 pista) y gincana para adultos.

## Para quién
Un grupo de amigos que organiza un evento de día completo (y noche opcional) y quiere que cada uno entre desde su propio móvil para apuntarse, ver partidos, jugar la gincana y ajustar cuentas sin líos.

## Funciones
- **Participantes:** añadir/editar personas con foto (subida desde el móvil) o emoji, cuándo vienen (`mañana`, `tarde`, `todo el día`), si se quedan a dormir (`sí`/`no`), en qué cuentas participan (`bbq`, `picoteo`, `cena`, `alcohol`, `cervezas y vino`), si juegan al pádel y su nivel (`bajo`, `medio`, `alto`). Incluye por defecto a `ALBITA` y `TETA`.
- **Cuentas (tipo Tricount):** subir/pegar tickets con líneas divididas por categoría, registrar quién pagó, calcular balances por persona según sus categorías activas y mostrar los pagos mínimos recomendados (con registro de pagos realizados).
- **Torneo de Pádel (Americano):** 1 pista, parejas compensadas por nivel, reparto equitativo de partidos para que todos jueguen lo mismo y clasificación por puntos estándar de americano.
- **Gincana:** generador de grupos aleatorios, lista precargada de juegos para adultos (editable) y marcador por equipos.

## Fuera de alcance
- Registro con contraseña o autenticación compleja (se entra con enlace/código de evento).
- Pasarela de pagos real (solo cálculo de deudas y registro manual de pagos).
- OCR automático de pago (se pega texto escaneado o se introduce manualmente, con opción de adjuntar foto de referencia).

## Tecnología
- Frontend: HTML + JavaScript (ES Modules) + Tailwind CSS (CDN), diseño *mobile-first*, sin necesidad de Node/npm.
- Servidor local: `python3 -m http.server`.
- Base de datos, almacenamiento de fotos y tiempo real: Supabase (Postgres + Storage + Realtime) vía CDN.
- Pruebas: `python3 -m unittest` para verificar servidor, HTML y endpoints/estructura.

## Datos y claves
Las claves van en `.env` (nunca en git) y sus nombres en `.env.example`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (también se acepta el nombre antiguo `NEXT_PUBLIC_SUPABASE_ANON_KEY`)

Netlify genera `config.js` durante el build desde estas variables. La clave `anon` es pública para el navegador; nunca debe usarse aquí la clave `service_role`.

## Cómo se prueba
- **Cuentas:** Un ticket con 100 € de `bbq` (participan Albita y Teta) y 20 € de `cervezas y vino` (solo participa Teta), pagado por Albita → Albita debe recibir 70 € de Teta.
- **Pádel:** 8 jugadores de distintos niveles en 1 pista → se generan rondas con parejas equilibradas y todos juegan el mismo número de partidos.
- **Sincronización:** dos móviles con el mismo enlace/sala ven los cambios de participantes, cuentas, torneo, gincana, sugerencias y compra.
- **Compra:** los productos se organizan por BBQ, cena, bebida dura y bebida blanda; marcar uno como comprado no lo elimina.
