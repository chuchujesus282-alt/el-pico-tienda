# Fotos de Electricidad

Los 1207 productos de Electricidad tienen imagen. Se usan 904 archivos WebP. Las últimas 544 ilustraciones de referencia cubren 769 códigos según las especificaciones del catálogo. Las medidas de una misma serie pueden compartir imagen.

| Subcategoría | Con imagen | Pendientes | Total |
| --- | ---: | ---: | ---: |
| Iluminación | 271 | 0 | 271 |
| Cableado | 246 | 0 | 246 |
| Dispositivos de conexión | 341 | 0 | 341 |
| Protección | 73 | 0 | 73 |
| Control de motores | 107 | 0 | 107 |
| Instalación y montaje | 169 | 0 | 169 |
| Total | 1207 | 0 | 1207 |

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
- La tienda autorizó ilustraciones de referencia basadas en las especificaciones para variantes sin foto exacta. [referencias-pendientes.json](referencias-pendientes.json) conserva las dudas para sustituirlas por fotos verificadas cuando se disponga de ellas.
- Guardar los WebP cuadrados de 1080 píxeles sobre blanco en public/productos/electricidad/. Usar el prefijo ref- para las ilustraciones y fotos de serie a fin de activar el aviso de referencia.
- Registrar cada código en datos/imagenesElectricidad.json con nombre, marca y descripción normalizados en mayúsculas, sin espacios repetidos ni extremos, y la ruta pública. Respetar las fotos previas de Saint y las reglas de lib/imagenElectricidadPorCodigo.ts. Evitar cambios en precios, existencias o diseño.
- Verificar existencia, dimensiones y correspondencia de cada archivo. Ejecutar las pruebas indicadas en AGENTS.md, incluida lib/__tests__/imagenElectricidadPorCodigo.test.ts. Actualizar esta tabla y el registro de CLAUDE.md al cerrar cada lote.
