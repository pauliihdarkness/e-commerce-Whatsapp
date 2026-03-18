const { chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const http = require('http');

// Esperar a que el servidor esté disponible
async function waitForServer(url, maxAttempts = 10) {
  console.log(`⏳ Esperando que el servidor esté listo en ${url}...`);
  
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await new Promise((resolve, reject) => {
        const req = http.request(url, { method: 'HEAD', timeout: 3000 }, (res) => {
          resolve(res);
        });
        req.on('error', reject);
        req.end();
      });
      console.log('✓ Servidor listo!');
      return true;
    } catch (e) {
      console.log(`  Intento ${i + 1}/${maxAttempts}... ${e.message}`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }
  throw new Error('Servidor no respondió');
}

async function captureScreenshots() {
  const baseUrl = 'http://localhost:5173';
  const screenshotsDir = path.join(__dirname, 'screenshots');

  // Crear directorio de capturas
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  // Configurar viewport sizes
  const viewports = {
    mobile: { width: 375, height: 812, name: 'Mobile (iPhone)' },
    tablet: { width: 768, height: 1024, name: 'Tablet (iPad)' },
    desktop: { width: 1920, height: 1080, name: 'Desktop' }
  };

  // Páginas a capturar
  const pages = [
    { path: '/', name: 'Home' },
    { path: '/productos', name: 'Productos' },
    { path: 'https://demo-low-ecommerce.netlify.app/productos/arneses/modelo-1', name: 'Detalle Producto' }
  ];

  const browser = await chromium.launch({ 
    headless: true,
    args: ['--disable-blink-features=AutomationControlled']
  });

  try {
    for (const page of pages) {
      console.log(`\n📸 Capturando página: ${page.name}`);

      for (const [sizeKey, viewport] of Object.entries(viewports)) {
        const context = await browser.newContext({ 
          viewport,
          colorScheme: 'light'
        });
        const pageObj = await context.newPage();

        try {
          const url = `${baseUrl}${page.path}`;
          console.log(`  ${viewport.name}... `);
          
          // Navegar con espera a que cargue DOM
          await pageObj.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
          
          // Esperar a que React renderice (busca elemento principal)
          await pageObj.waitForSelector('body', { timeout: 10000 }).catch(() => {});
          
          // Esperar componentes específicos según página
          if (page.path === '/') {
            await pageObj.waitForSelector('header, main', { timeout: 10000 }).catch(() => {});
          } else if (page.path === '/productos') {
            await pageObj.waitForSelector('.catalog-hero, .main-content', { timeout: 10000 }).catch(() => {});
          }
          
          // Esperar adicional para que React termine
          await pageObj.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
          
          // Pequeña pausa para animaciones
          await new Promise(r => setTimeout(r, 1000));

          const screenshotPath = path.join(screenshotsDir, `${page.name}-${sizeKey}.png`);
          await pageObj.screenshot({ 
            path: screenshotPath, 
            fullPage: true,
            type: 'png'
          });

          console.log(`    ✓ Guardado en: screenshots/${page.name}-${sizeKey}.png`);
        } catch (error) {
          console.error(`    ✗ Error: ${error.message}`);
        } finally {
          await context.close();
        }
      }
    }

    console.log('\n✅ ¡Capturas completadas!');
    console.log(`   Directorio: ${screenshotsDir}`);
  } finally {
    await browser.close();
  }
}

(async () => {
  try {
    await waitForServer('http://localhost:5173');
    await captureScreenshots();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
})();
