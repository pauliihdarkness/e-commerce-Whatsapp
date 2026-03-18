const fs = require('fs')
const path = require('path')

const PUBLIC_IMAGES = path.resolve(__dirname, 'public', 'images')
const MANIFEST_PATH = path.resolve(__dirname, 'public', 'manifest.json')

function isImage(name) {
  return /\.(png|jpe?g|webp)$/i.test(name)
}

/**
 * Escanea un directorio y genera un objeto anidado representando la estructura
 */
function scanDir(dirPath) {
  const result = {}
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })

  // Primero buscamos imágenes en este nivel
  const images = entries
    .filter(e => e.isFile() && isImage(e.name))
    .map(e => e.name)
    .sort()

  // Si hay imágenes en la raíz de esta carpeta, las guardamos
  if (images.length > 0) {
    result._images = images
  }

  // Luego procesamos subcarpetas
  const subDirs = entries.filter(e => e.isDirectory())
  for (const d of subDirs) {
    result[d.name] = scanDir(path.join(dirPath, d.name))
  }

  return result
}

function run() {
  if (!fs.existsSync(PUBLIC_IMAGES)) {
    console.error('No existe la carpeta de imágenes:', PUBLIC_IMAGES)
    process.exit(1)
  }

  console.log('Escaneando estructura de imágenes en:', PUBLIC_IMAGES)
  const manifest = scanDir(PUBLIC_IMAGES)

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8')
  console.log('✓ Manifest generado exitosamente en:', MANIFEST_PATH)
}

run()
