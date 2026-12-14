<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Centro Ferretero El Pico: guía para agentes (Codex y otros)

Tienda en línea de una ferretería de Caracas. Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Vitest; publicada en Vercel.
El cliente arma su carrito y el pedido se cierra por WhatsApp: la web NO cobra. Responde al usuario en español, tuteando y en palabras simples.

Este archivo es el resumen. El detalle está en `CLAUDE.md`, que vale para cualquier agente aunque se llame así. Pesa unos 360 KB, casi todo historial: **no lo leas entero**.

- Estructura, arquitectura y reglas: lo que está antes de `## Registro de cambios`. Busca ahí el archivo o tema que vas a tocar.
- Historial: lo más reciente va arriba del registro. Lee las primeras entradas al empezar y busca por palabra el resto.
- Si algo se contradice, mandan el código y la entrada más reciente del registro.

| Vas a tocar | Lee antes |
|---|---|
| Algo visual | `docs/guia-de-estilo.md` |
| Datos de productos, Saint | `docs/datos.md` |
| Búsqueda o recomendaciones | `docs/recomendaciones.md` |
| Calculadoras | `docs/FORMULAS.md` |
| Cuentas, pedidos, eventos | "Cuentas, pedidos y eventos" en `CLAUDE.md`, `docs/cuentas.md`, `docs/eventos.md` |
| Fotos de productos | "Fotos de productos", más abajo, y `docs/fotos-genericas.md` |

## Comandos

- `npm run dev`: servidor local en http://localhost:3000
- `npm run lint`, `npm test` y `npm run build`: los tres antes de cada commit.
- `npm run db:generate` y `npm run db:migrate`: solo si cambia `lib/db/esquema.ts`. En local, siempre contra la rama `dev` de Neon.

Al traer cambios de GitHub, corre `npm install` si cambió `package.json` y `npm run db:migrate` si hay migraciones nuevas en `drizzle/`.

## Dónde está cada cosa

- `app/`: páginas. `components/`: piezas. `lib/`: lógica, con pruebas en carpetas `__tests__/`. `types/`: tipos.
- `lib/catalogo.ts`: ÚNICA entrada a los productos. Vienen en vivo de Saint, el sistema de la tienda (`lib/saint.ts`).
- `lib/categoriasSaint.ts`: las 10 categorías y su código de Saint. Nunca uses el código 1 ("POR ARREGLAR").
- `lib/agrupaciones.ts`: agrupa medidas de un mismo producto y decide qué foto lleva cada uno.
- `lib/cuenta.ts`, `lib/auth.ts`, `lib/db/`: cuentas (Better Auth) y base de datos en Neon. El SQL Server de la tienda no se toca.
- `lib/tienda.ts` y `lib/horario.ts`: dirección, contacto y horario. Nunca los escribas a mano en una página.
- `datos/*.json`: sinónimos, complementarios y destacados, editables sin programar.

## Reglas que no se rompen

**Datos y seguridad**
- Los secretos viven solo en `.env.local` y en Vercel. No los muestres, no los copies a otro archivo ni los subas. Una variable nueva se documenta en `.env.example`, sin su valor.
- Los precios son reales, de venta. No inventes precios, descripciones, opiniones ni datos de la tienda.
- No hay inventario: no muestres "disponible" ni "agotado".
- En los eventos nunca se guarda IP, nombre, correo ni teléfono. Si cambia qué datos se guardan, actualiza `/privacidad`.

**Diseño**
- La paleta es rojo, blanco y azul, SIN amarillo. Usa solo los tokens de `app/globals.css`; nunca un color hex en un componente.
- Reutiliza antes de crear: `ProductCard` para todo producto, `Precio` para todo precio, `TituloSeccion` para los títulos y `Franja` o `Contenedor` para el ancho.
- Primero el teléfono. Revisa en 375, 768, 1280 y 1920 px.
- Imágenes con `next/image`. Para íconos, sigue lo que ya usa la página que estás tocando.
- Textos en español de Venezuela, tuteando. No muestres el nombre de Saint en MAYÚSCULAS: usa `tituloProducto()`.

## Trabajo en equipo

Trabajan dos personas en paralelo y pueden usar agentes distintos (Codex, Claude Code). Cada página tiene responsable en `CLAUDE.md`:

- **Persona A** (en git, `jesus`): inicio, cuentas, favoritos, carrito, buscar, ubícanos, horario, contacto, cómo comprar, privacidad.
- **Persona B** (en git, `samuferco`): categoría, producto, finalizar pedido, opiniones, calculadoras, lista, direcciones y `lib/agrupaciones.ts`.

1. Antes de empezar: `git pull` y mira las últimas entradas del registro.
2. Trabaja en una rama, no directo en `main`. Haz commit, push o pasa a `main` solo cuando el usuario lo pida. Vercel publica desde GitHub.
3. No cambies componentes COMPARTIDOS ni páginas del compañero sin que la tarea lo pida; avísale al usuario antes. Si hace falta una variante, agrégala como prop opcional.
4. Con cada cambio importante, agrega una línea ARRIBA del registro de `CLAUDE.md` y corrige las secciones afectadas. Así se entera el compañero. Formato: ``- AAAA-MM-DD · `rama` · persona A · **Qué cambió.** Detalle.``
5. Commits en español, cortos y descriptivos.

## Fotos de productos

Saint no trae fotos: se asignan por el NOMBRE del producto con reglas (regex). La primera que encuentra gana, en este orden, en `lib/agrupaciones.ts`:
`FOTOS_SAINT` (por código) → `fotoPorNombre` (marcas) → `fotoTornilleria` → `fotoCerrajeria` → `fotoConstruccion` → `fotoGenerica`.

Ya están hechas Tornillería, Cerrajería y Construcción. Para otra categoría, copia el patrón de `lib/fotosConstruccion.ts` y su prueba:

1. El dueño entrega una carpeta por categoría, con subcarpetas por subcategoría y el nombre del producto en cada archivo. No modifiques los originales.
2. **Mira cada foto**, no te fíes solo del nombre del archivo: compara marca, color, envase y código impreso con el producto de Saint. Si muestra otra cosa, no la uses y díselo al dueño.
3. Guárdalas en `public/productos/<categoria>/`: `.webp` de 1080×1080, fondo blanco, producto centrado y completo, nombre en minúsculas, sin acentos y con guiones. `sharp` ya está instalado.
4. Escribe las reglas de la más específica a la más general. Una foto con marca a la vista solo va en productos de esa marca.
5. Lo que no calza queda SIN foto a propósito. Es mejor el ícono que una foto equivocada.
6. Prueba las reglas contra los productos reales de la categoría, agrega pruebas y mira el resultado en la tienda.

## Pendientes (al 2026-12-14)

- **Construcción, fotos por confirmar con el dueño** (puestas por nombre, con dudas): regatones cuadrados y rectangular (interno y externo parecen cambiados), molduras (salen blancas; Saint dice roble, cedro o haya), poleas de construcción doble y sencilla (parecen de correa), mallas pollito y pajarera (quizá cambiadas entre sí), Sika Silicón en cuñete (la foto es una lata).
- **Construcción, fotos que hay que rehacer** (la entregada mostraba otro producto y no se usó): perfil riel, lámina de fibrocemento, lámina zen zen, salida manómetro acetileno, cruceta para cerca, solvente limpiador PVC, unión con rosca macho de gas, cadena vital para señorita, driza p/yoyo.
- **Construcción, sin fotos todavía:** escaleras, mangueras, cintas adhesivas, control de plagas, espumas y poliuretano.
- **Prueba de velocidad:** en la PC de persona A falla una prueba de `npm test` (`rendimiento.test.ts`: "Te puede interesar" tarda unos 700 ms y el límite es 500). Falla igual sin cambios: es la velocidad del equipo. No subas el límite sin preguntar; cualquier OTRA falla sí es real.
- Otros pendientes: "Fase actual del proyecto" en `CLAUDE.md`.
