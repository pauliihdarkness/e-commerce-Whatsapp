# Aries Arneses — Catálogo (Vite + React)

Instrucciones rápidas:

1. Desde la carpeta `Page` instala dependencias:

```bash
cd Page
npm install
```

2. Genera el manifiesto y copia las imágenes desde el extractor:

```bash
npm run generate-manifest
```

Esto copiará las carpetas desde `Software/pdf_image_extractor/out` a `Page/public/images` y creará `public/manifest.json`.

3. Levanta la app en modo desarrollo:

```bash
npm run dev
```

La app mostrará cada carpeta como una sección del catálogo con las imágenes en orden (importante para precios y orden del catálogo).
