# Fotos de producto

Mientras `media.usePlaceholders` sea `true` en `data/config.ts`, la tienda muestra placeholders SVG
(`/public/placeholders`). Cuando tengas las fotos reales:

1. Exportalas en **WebP**, **cuadradas 1:1** (mínimo 1200 × 1200 px), menos de 200 KB cada una.
2. Copialas con estos nombres exactos:

```
public/products/{slug}/{color}/01.webp   recorte del producto SOBRE EL COLOR DE LA SITUACIÓN (o fondo transparente)
public/products/{slug}/{color}/02.webp   en uso (lifestyle)
public/products/{slug}/{color}/03.webp   detalle de las almohadillas
public/products/{slug}/{color}/04.webp   con el estuche
public/products/{slug}/{color}/05.webp   en la mano (para ver el tamaño)
public/products/{slug}/descripcion/01.webp …   imágenes largas de descripción (1080 × 1350)
public/lifestyle/{nombre}.webp                  foto del hover de la tarjeta y de "¿Es para mí?"
public/situations/{situacion}.webp              tarjetas de situación (4:5)
public/hero.webp                                hero de la home (1600 × 900)
```

`{slug}` y `{color}` en minúsculas y sin acentos: `karvo-sleep/noche`, `karvo-focus/salvia`,
`karvo-event/cristal`, `karvo-kids/amarillo`, `almohadillas-de-repuesto/transparente`,
`estuche/negro`, `pack-pareja/noche-noche`, etc. La lista completa de rutas sale de
`npm run placeholders` (genera un SVG por cada imagen que referencia el catálogo, en la misma estructura).

3. Poné `media.usePlaceholders: false` en `data/config.ts`.

Las fotos de la primera posición (01) van sobre el color de la situación del producto:
Dormir `#1B2A4A` · Concentración `#1E6B4F` · Sensibilidad `#FF7A66` · Eventos `#5B3FA8` · Chicos `#FFD23F`.
