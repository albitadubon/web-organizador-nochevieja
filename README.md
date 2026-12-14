# Plantilla del curso de vibecoding

## Publicar y activar la sala compartida

La web necesita un proyecto de Supabase para que los móviles compartan los cambios. En Supabase, ejecuta `supabase/schema.sql` en el SQL Editor y copia la URL del proyecto y su clave pública `anon`.

Guarda esos valores localmente en `.env` (nunca subas ese archivo):

```text
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=tu-clave-publica
```

Ejecuta `python3 scripts/build-config.py`. Se generará la carpeta `dist/` con la web y la configuración del navegador. En Netlify puedes conectar este repositorio para que `netlify.toml` la construya automáticamente, o desplegar manualmente el contenido de `dist/` desde la sección **Deploys** del sitio. Para el despliegue automático, añade las mismas dos variables en **Site configuration → Environment variables** antes de publicar.

El enlace normal usa la sala `NOCHEVIEJA26`. Comparte la dirección publicada y cualquiera que la tenga puede editar esa sala, sin crear usuario. Para separar grupos, comparte una dirección terminada en `?sala=CODIGO`. La clave publishable es pública; nunca configures una clave `service_role` o `secret` en estas variables.

Este repositorio es el punto de partida de tu proyecto. No trae código de aplicación, sino las instrucciones para que tu agente (Claude Code u OpenCode) trabaje con orden. Sirve para una página HTML, una app de Streamlit en Python u otra cosa.

## Cómo empezar

1. Pulsa **Use this template** en GitHub y clona tu nuevo repositorio.
2. Rellena `docs/project-info.md`.
3. Copia `.env.example` a `.env` (`cp .env.example .env`; en Windows, `copy .env.example .env`).
4. Abre Claude Code u OpenCode en la carpeta.

## Qué hace cada archivo

- `AGENTS.md`: las normas de trabajo del agente.
- `CLAUDE.md`: hace que Claude Code lea `AGENTS.md`.
- `PLAN.md`: las fases del proyecto y lo que falta por hacer.
- `README.md`: esta guía.
- `.env.example`: los nombres de las claves, sin valores.
- `.gitignore`: lo que git no debe subir, como `.env`.
- `docs/project-info.md`: la descripción de tu app.
- `e2e/README.md`: dónde van los tests de extremo a extremo.

## Los dos archivos de contexto

- `docs/project-info.md` dice **qué es la app** y cambia en cada proyecto.
- `AGENTS.md` dice **cómo se trabaja** y es igual en todos.

## Primer prompt sugerido

> Lee AGENTS.md, docs/project-info.md y PLAN.md, y propón el plan para la Fase 0. No escribas código todavía.

## Recuerda

El push lo haces tú, después de revisar con `git status` que `.env` no aparece.

Si usas GitHub, instala `gh` y haz `gh auth login` una vez. Así el agente podrá abrir pull requests, siempre pidiéndote permiso antes.
