# Guía de estilo — Centro Ferretero El Pico

## Colores de marca
**Sin amarillo (2026-12-08):** la paleta es rojo, blanco y azul. Los tokens `amarillo-obra`, `amarillo-obra-oscuro` y `amarillo-claro` ya no existen. Sobre fondos claros, `pico-rojo` (y `rojo-suave` donde era amarillo claro); sobre azul oscuro, `rojo-claro` para textos e íconos pequeños y `pico-rojo` para fondos de botones e insignias.

| Token | Valor | Uso |
|---|---|---|
Rebranding (logo nuevo): rojo del logo y azul marino de "CENTRO FERRETERO". Aplicado a toda la tienda.

| Token | Valor | Uso |
|---|---|---|
| `pico-azul` | #0c2d4e | Azul marino del logo. Estructura: barra de categorías, footer, títulos, botón de buscar, iconos del header, botones secundarios |
| `pico-azul-oscuro` | #071d33 | Hover de elementos azules, degradados |
| `pico-azul-claro` | #e7eef5 | Fondos suaves, chips, filtros activos |
| `pico-rojo` | #c4161c | Rojo del logo. Acción y acentos: "Agregar", precios, contador del carrito, filetes de títulos |
| `pico-rojo-oscuro` | #9e1117 | Hover de elementos rojos |
| `pico-blanco` | #ffffff | Fondo de tarjetas y del header |
| `arena` | #f3eee6 | Tono cálido de página (2026-12-06): fondo de página, `campo` y `menu-fondo` |
| `concreto` | #e9e1d4 | Tono cálido (2026-12-06): bordes, rellenos, `borde-foto`, `campo-borde` y `repisa-fondo` |
| `fondo-pagina` | = `arena` | Fondo de la página (antes #eef2f6) |
| `gris-fondo` | = `concreto` | Rellenos: campos, esqueletos, chips (antes #d7dfe8) |
| `gris-borde` | = `concreto` | Bordes de tarjetas, divisores, inputs (antes #e1e6ec) |
| `gris-texto` | #586272 | Texto secundario (marca, código, descripciones) |
| `texto` | #14202e | Texto principal |
| `estrella` | = `pico-rojo` | Estrellas de calificación (antes #f2a516; sin amarillo desde el 2026-12-08) |
| `estado-abierto` | #15803d | Verde SOLO para estados "abierto" (horario de la tienda). Cerrado usa `pico-rojo`. No usarlo como color de marca |
| `estado-abierto-claro` | #22c55e | El mismo "abierto", pero sobre fondo oscuro (`pico-azul`), donde el de arriba casi no se ve. Hoy: punto de los paneles de /horario y /contacto |
| `whatsapp` | #25d366 | Verde de WhatsApp: SOLO el botón grande de WhatsApp de /contacto |
| `whatsapp-texto` | #053b1c | Texto sobre `whatsapp` (verde muy oscuro) |
| `afiche-tornilleria` | #dfe6ee | Fondo del afiche de Tornillería (página de categoría) |
| `afiche-vehiculos` | #2b3440 | Fondo del afiche de Vehículos (página de categoría) |
| `gris-azulado` | #6a85a3 | Cantidad de cada pastilla de subcategoría bajo el afiche; "ENTREGAR EN" del header |
| `campo` | #f2f6fa | Fondo del buscador del header y de los cuadritos de Calculadoras, Favoritos y Mi cuenta |
| `campo-borde` | #dbe5ef | Borde fino del buscador y de "Entregar en" |
| `rojo-suave` | #fbe7e8 | Rojo claro de fondo (antes `amarillo-claro`): cuadrito del camión de "Entregar en", opción elegida de finalizar pedido, líneas dudosas de /lista |
| `rojo-claro` | #ff4d55 | Rojo para TEXTOS e ÍCONOS PEQUEÑOS sobre azul oscuro (cabecera, barra de categorías, calculadoras, paneles, afiches oscuros), donde `pico-rojo` no se lee. Para fondos de botones e insignias, `pico-rojo` |
| `corazon-claro` | #fbd6d8 | Relleno del corazón duotono (Favoritos) |
| `cat-tornilleria` | #7d8b99 | Cuadrito de Tornillería (barra de categorías y /categorias; `IconosCategoria.tsx`) |
| `cat-pinturas` | #5b3d9a | Cuadrito de Pinturas (ídem) |
| `cat-jardin` | #2f7d5b | Cuadrito de Hogar y jardín (ídem) |
| `menu-fondo` | #f8fafc | Parte derecha (marcas) del menú desplegable de la barra de categorías |
| `header-etiqueta` | #8fb0d1 | "ENTREGAR EN" sobre la cabecera azul |
| `header-texto` | #c9d7e6 | Nombres de la barra de categorías (azul oscuro) |
| `encabezado-descripcion` | #4b6a8c | Descripción de la franja clara de título de las páginas internas (`EncabezadoPagina`) |
| `logo-divisas` | #1f8a4c | Verde del billete del logo de Divisas en finalizar pedido (`LogosPedido.tsx`); no usarlo en otra cosa |

Íconos de la cabecera azul (desde el 2026-12-07): de línea, en `components/icons/IconosCabecera.tsx` (trazo blanco de 1.8 redondeado, sin rellenos, un solo detalle `rojo-claro`; el carrito todo blanco), en cuadritos de 40px (`claseCuadritoHeader` de `accionHeader.ts`). En las páginas claras siguen los duotono de `components/icons/IconosPico.tsx` (línea `pico-azul` de 1.8 + un relleno de color).

Sombras del afiche de categoría: `--shadow-afiche` (el bloque) y `--shadow-circulo` (el círculo blanco y sus cápsulas). Colores de cada afiche: `lib/afiches-categoria.ts`, siempre como `var(--color-…)`.

Los tokens `logo-*` (`logo-rojo`, `logo-marino`, `logo-marino-oscuro`, `logo-marino-claro`, `logo-rojo-oscuro`) son los mismos colores con otro nombre; los usan las páginas de persona B.

Regla de proporción: el azul marino domina la estructura (barra de categorías y footer), el blanco del header deja respirar el logo rojo, y el rojo se reserva para lo que invita a actuar y para pequeños acentos (filete de los títulos, subrayado de la categoría activa). Si todo es rojo, nada destaca.

Logo: `components/layout/Logo.tsx` dibuja en SVG solo las dos montañas del logo nuevo (`Montanas`, exportado). Sobre blanco (header) van rojas (`placa={false}`); sobre azul (footer), en un cuadro rojo con montañas blancas (por defecto). En el footer va acompañado de "CENTRO FERRETERO / EL PICO" en texto.

## Base del rediseño (2026-12-02)
Rediseño visual en pasos (persona B). Base creada en `app/globals.css`; las secciones la van adoptando paso a paso.

**Fondo de página:** `fondo-pagina` (#eef2f6), parejo (antes `gris-fondo` con un degradado hacia azul claro arriba). `gris-fondo` (#d7dfe8) se queda para rellenos: campos, esqueletos de carga, chips y franjas grises.

**Utilidades** (en `@utility`; el efecto de hover solo con mouse —`hover: hover`— y sin movimiento con "reducir movimiento"):

| Clase | Qué hace | Dónde va |
|---|---|---|
| `sombra-flota` | Sombra de dos capas: `0 1px 2px` + `0 14px 30px -16px` del azul pico oscuro (`--shadow-flota`) | Tarjetas que "flotan" sobre el fondo |
| `sombra-flota-hover` | Al pasar el mouse sube 5px y la sombra pasa a `0 2px 4px` + `0 26px 40px -20px` (`--shadow-flota-hover`); 0,35 s con `--ease-flota` (`cubic-bezier(.2,.7,.2,1)`) | JUNTO con `sombra-flota`, en tarjetas que se pueden tocar |
| `marco-foto` | Marco blanco de 7px (4px bajo 640px), radio 14px, sombra profunda `0 2px 4px` + `0 30px 44px -22px` (`--shadow-marco`); recorta lo de adentro | El contenedor de una foto grande |
| `marco-foto-chico` | El mismo marco con 5px (3px bajo 640px) y radio 10px | Fotos de tarjetas pequeñas |
| `zoom-foto` | Las `<img>` de adentro se acercan a 1.06 al pasar el mouse por el contenedor, en 0,6 s | El contenedor de la foto (con `marco-foto` o `overflow-hidden`) |

**Tintes por categoría** (fondo claro / fondo un poco más oscuro / texto). Úsalos con `tinteDeCategoria(slug)` de `components/ui/tintes.ts`, que da las clases (`fondo`, `fondoFuerte`, `texto`); las categorías sin tinte propio usan el de tornillería.

| Tinte | Fondo | Fondo fuerte | Texto |
|---|---|---|---|
| `tinte-tornilleria` (y por defecto) | #e7eef5 (= `pico-azul-claro`) | #dbe5ef | #0c2d4e (= `pico-azul`) |
| `tinte-cerrajeria` | #fbe7e8 | #f7d7d9 | #9e1117 (= `pico-rojo-oscuro`) |
| `tinte-pinturas` | #e6f0fb | #d6e5f7 | #1d4f99 |
| `tinte-construccion` | #fbe7e8 | #f7d7d9 | #9e1117 (= `pico-rojo-oscuro`; sin amarillo desde el 2026-12-08) |

Clases de Tailwind: `bg-tinte-pinturas`, `bg-tinte-pinturas-fuerte`, `text-tinte-pinturas-texto`, etc.

## Tokens en Tailwind (app/globals.css, Tailwind v4)
Ver `app/globals.css`: colores de arriba, radios (`tarjeta` 20px, `boton` 12px, `banner` 16px, `chip`), sombras (`tarjeta` = `flota`, `tarjeta-hover` = `flota-hover`, `boton-hover`) y animaciones.

## Simetría (2026-12-08)
- **Un solo contenedor:** cabecera, barra de categorías, contenido y pie usan el mismo ancho (`max-w-pagina`) y margen (`px-pagina`). El logo, el primer ícono de la barra de categorías, los títulos y las tarjetas caen en la misma línea a la izquierda; el carrito, el último ítem de categorías y el borde de las tarjetas, a la derecha.
- **Barra de categorías:** desde 1280px, repartidas con el mismo espacio (`justify-between`), relleno de 8px a los dos lados de cada ítem; bajo 1440px, compactas (13px, ícono de 20px) para que quepan las 10.
- **Separaciones:** 16px entre tarjetas; 56px entre secciones (36px en el teléfono).
- **Radios:** tarjetas 20px (`rounded-[20px]` o `rounded-tarjeta`), botones 12px (`rounded-[12px]` o `rounded-boton`). Sombra de tarjeta: `sombra-flota` (o `shadow-tarjeta`, que es la misma).
- **Botones e inputs de una misma fila:** misma altura, 44–48px (`h-11`/`h-12`). Flechas de carrusel: 44px.
- **Bloques de dos columnas** (calculadoras del inicio, ficha de producto, finalizar pedido, cada calculadora, Pega tu lista): las dos columnas empiezan y terminan a la misma altura. Si una columna es fija al bajar (resumen, panel), la TARJETA se estira (`items-stretch`) y su CONTENIDO va en un `div` interior con `sticky`.
- **Encabezados de sección:** siempre `TituloSeccion`; "Ver todo" y las flechas a la derecha, centrados con el título.

## Animaciones (siempre con `motion-safe:`)
- `animate-aparecer`: entrada (sube y se aclara). `animate-latido`: pequeño pulso (confirmaciones, contador del carrito). `animate-flotar`: vaivén lento de íconos decorativos de banners. `animate-sacudir`: sacudida de íconos al pasar el mouse (carrito, WhatsApp). `animate-destello`: brillo que recorre el filete rojo del footer. `animate-deriva`: vaivén muy lento (montañas de fondo del footer).
- `Boton` ya trae: sube 2px y sombra al pasar el mouse, brillo que cruza el primario, y se encoge al presionar.
- `components/ui/Revelar.tsx`: envuelve una sección para que aparezca al bajar. No envuelvas modales ni barras `fixed`.
- Tarjetas: suben 4px, sombra, filete rojo arriba e imagen que se acerca un poco.

## Tipografía
- Fuente de toda la tienda: Chakra Petch (esquinas cortadas, como el logo), cargada en `app/layout.tsx` (variable `--font-chakra`). Si no cargara, cae a la letra del sistema.
- Título de sección: 20px móvil / 24px escritorio, peso 700, color `pico-azul`, con un filete rojo inclinado a la izquierda (`TituloSeccion`).
- Nombre de producto: 14px, peso 500, máximo 2 líneas (`line-clamp-2`), en formato oración con `tituloProducto()`.
- Precio: 18px, peso 700, color `pico-rojo`.
- Texto secundario: 13px, color `gris-texto`.

## Formas y espaciado
- Espaciado en múltiplos de 4px. Separación entre secciones: 32px móvil / 48px escritorio.
- Contenedor: ancho máximo 1760px con el margen incluido (`max-w-pagina`) y margen lateral fluido entre 16 y 48px (`px-pagina`); ambos se definen solo en `app/globals.css`. Las páginas se arman con franjas de borde a borde (`Franja`) que alternan `gris-fondo` y blanco, y las interiores empiezan con `EncabezadoPagina` (franja azul con ruta, acento rojo y título). Los carruseles de productos muestran 6 tarjetas desde 1536px (5 en escritorio) y las grillas 5 columnas.
- Tarjetas: fondo blanco, borde `gris-borde`, radio `tarjeta`, sombra `tarjeta`; al pasar el mouse sube a `tarjeta-hover` y se eleva 2px.
- Botones: radio `boton`, altura 40px, peso 600. Primario rojo con texto blanco; secundario contorno azul.
- Banners: radio `banner`, sin borde, imagen a sangre (cubre todo el recuadro).

## Distribución de la página principal (de arriba a abajo)
1. Header (blanco): logo oficial sin placa a la izquierda, píldora "Tasa BCV" (círculo rojo "Bs" + cifra, a la derecha del buscador; compacta en móvil), buscador ancho al centro (fondo blanco, borde de 2px `pico-azul`, radio completo, botón azul "Buscar"), "Mi cuenta" y "Carrito" en azul con su texto (desde 1024px) y contador rojo a la derecha. En móvil el buscador baja a una segunda fila.
2. Barra de categorías (blanca, con la línea roja/amarilla/azul abajo, desde el 2026-12-05): las categorías en una fila con su cuadrito de color (`IconosCategoria`) y un menú desplegable al pasar el mouse, solo desde 768px. En el teléfono no existe: las categorías se abren desde la barra inferior.
2b. Teléfono: barra inferior fija (degradado azul marino, 64px): Inicio, Categorías, Carrito (al centro, botón rojo redondo que sobresale), Favoritos y Entrar; ícono en una píldora (roja llena y con el filete rojo inclinado arriba en la pestaña activa), nombre en mayúsculas debajo y contador en carrito y favoritos. Reemplaza a las bolas flotantes de subir y de carrito.
3. Banner principal: un carrusel a todo el ancho del Contenedor, dentro de un marco blanco (`marco-foto`: 4px en el teléfono, 8px desde 768px; bordes de 18px / 30px); 158px de alto en el teléfono, 360px en tableta y 470px desde 1024px. Foto a pantalla completa con el foco a la derecha, degradado azul a la izquierda, etiqueta "01 / CATEGORÍA" en mono amarilla y la cinta métrica abajo.
3a. (Quitada del inicio el 2026-12-04; el componente sigue) Barra "¿Qué vas a hacer hoy?" (`BarraTareas`): desde 1024px, blanca y separada, debajo del carrusel, con 4 accesos y "Calcular material →" rojo; en el teléfono, 4 botones cuadrados y una franja roja "¿Cuánto material te hace falta? Calcular →".
3b. Orden del inicio (desde el 2026-12-03): carrusel con la barra de tareas, 01 "Te puede interesar", 02 "Proyectos" (`ProyectosInicio`), 03 la franja de calculadoras de borde a borde (`FranjaCalculadoras`), 04 marcas en repisa (`MarcasRepisa`, también de borde a borde), 05 "Nuestros recomendados" y los departamentos (06, 07…). Las garantías (`GarantiasInicio`) y la barra de tareas se quitaron el 2026-12-04. Ya no van en el inicio los banners horizontales (`BannersPromocionales`) ni las columnas (`ColumnasCategorias`).
4. Sección de productos "Te puede interesar": TituloSeccion + carrusel horizontal de ProductCard.
6. Sección "Nuestros recomendados": carrusel de productos.
7. "Marcas que encuentras aquí": "marcas en repisa" (`MarcasRepisa`), franja de borde a borde tras la de calculadoras: etiquetas blancas de anaquel con el logo, una franja de color arriba y "ANAQUEL A-01" con código de barras abajo, en filas de 5 (3 en el teléfono) apoyadas sobre repisas.
8. Secciones por categoría (ej. "Materiales de construcción", "Jardín"): banner de la categoría + carrusel de sus productos.
9. Footer (azul): filete rojo con brillo; logo y frase con botón de WhatsApp; columnas Categorías / Conócenos / Ayuda (aparecen en cascada con `Revelar retraso`); línea de derechos con "Volver arriba".

## Página de categoría
- Breadcrumb: Inicio › Nombre de categoría.
- Banner de la categoría (ancho completo, alto moderado).
- Título de la categoría + cantidad de productos.
- Escritorio: filtros en barra lateral izquierda (subcategoría, marca, rango de precio). Móvil: botón "Filtrar" que abre un panel.
- Ordenar por: relevancia, precio menor, precio mayor, nombre.
- Grilla con `GrillaProductos`: 2 columnas móvil, 3 tablet, 4 escritorio.
- Paginación al final (o botón "Cargar más").
- Estados obligatorios: cargando (esqueletos con la forma de ProductCard), sin resultados, error de conexión con el servidor.

## ProductCard (la misma en todo el sitio)
- Imagen cuadrada sobre fondo blanco, `object-contain`, con padding.
- Debajo: marca (texto secundario), nombre (2 líneas), precio.
- Botón "Agregar" rojo a lo ancho de la tarjeta.
- Si no hay imagen: placeholder gris con el icono de una herramienta, nunca un hueco vacío.
- Toda la tarjeta enlaza a `/producto/[id]`, excepto el botón.
