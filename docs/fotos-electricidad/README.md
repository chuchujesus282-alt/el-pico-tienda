# Fotos de Electricidad

El registro del 16 de diciembre de 2026 cubre 426 productos con 348 archivos WebP. Una imagen de referencia puede ilustrar varias medidas. Para retomar Iluminación desde otra PC, actualizar desde main y consultar los 107 casos sin foto en [referencias-pendientes.json](referencias-pendientes.json).

| Subcategoría | Con imagen | Pendientes | Total |
| --- | ---: | ---: | ---: |
| Iluminación | 164 | 107 | 271 |
| Cableado | 108 | 138 | 246 |
| Dispositivos de conexión | 79 | 262 | 341 |
| Protección | 24 | 49 | 73 |
| Control de motores | 36 | 71 | 107 |
| Instalación y montaje | 15 | 154 | 169 |
| Total | 426 | 781 | 1207 |

## Cómo obtener la lista actual

[inventario.json](inventario.json) contiene los códigos de Saint, las descripciones y los enlaces de búsqueda. Algunos enlaces solo sirven para investigar. Hay resultados con modelos distintos y páginas que muestran el logo del distribuidor. Verificar cada foto. Si el catálogo en vivo cambió, actualizar el inventario por código sin perder las referencias anteriores.

Desde la raíz del repositorio se pueden listar los pendientes de Iluminación en PowerShell con este comando.

~~~powershell
node -e "const a=require('./docs/fotos-electricidad/inventario.json'),d=require('./datos/imagenesElectricidad.json'),p=a.filter(x=>x.subcategoria==='Iluminación'&&!d[x.id]);console.log(p.length);console.table(p.map(({id,marca,nombre,descripcion})=>({id,marca,nombre,descripcion})))"
~~~

## Criterios acordados con la tienda

- Continuar por lotes sin esperar confirmaciones rutinarias. Publicar cuando lo autorice el usuario.
- Buscar referencias reales en internet por marca, serie y código. Comparar envase, etiqueta, forma, voltaje, potencia, color, casquillo y medidas. En luminarias distinguir empotradas y superficiales, redondas y cuadradas, y verificar temperatura de color.
- Para marcas, respetar los detalles del modelo. Evitar inventar etiquetas o sustituir el producto por uno genérico. En genéricos comprobar también si la descripción menciona una marca. Revisar visualmente cada archivo individual.
- Ante una variante dudosa dejarla sin foto y registrar el motivo y la fuente parcial en [referencias-pendientes.json](referencias-pendientes.json). Conservar los 50 casos de Construcción y los 111 de Electricidad mientras sigan sin resolver. Esta lista es acumulativa para el cierre de todas las categorías.
- Guardar los WebP cuadrados de 1080 píxeles sobre blanco en public/productos/electricidad/. Usar el prefijo ref- para las ilustraciones y fotos de serie a fin de activar el aviso de referencia.
- Registrar cada código en datos/imagenesElectricidad.json con nombre, marca y descripción normalizados en mayúsculas, sin espacios repetidos ni extremos, y la ruta pública. Respetar las fotos previas de Saint y las reglas de lib/imagenElectricidadPorCodigo.ts. Evitar cambios en precios, existencias o diseño.
- Verificar existencia, dimensiones y correspondencia de cada archivo. Ejecutar las pruebas indicadas en AGENTS.md, incluida lib/__tests__/imagenElectricidadPorCodigo.test.ts. Actualizar esta tabla y el registro de CLAUDE.md al cerrar cada lote.
