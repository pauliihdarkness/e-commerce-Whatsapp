const { chromium } = require('@playwright/test');
const path = require('path');

/**
 * Script para verificar SEO en diferentes páginas
 * Ejecutar: node seo-verification.js
 * Para usar local: node seo-verification.js --local
 */

async function verifySEO(baseUrl = 'https://demo-low-ecommerce.netlify.app') {
  const browser = await chromium.launch();
  
  // Configuración de pruebas
  const testPages = [
    {
      name: 'Home',
      url: `${baseUrl}/`,
      expectedTitle: 'Aries Arneses',
      expectedDescription: 'Catálogo profesional'
    },
    {
      name: 'Catalog - All Products',
      url: `${baseUrl}/productos`,
      expectedTitle: 'Todos los Productos',
      expectedDescription: 'Catálogo completo'
    },
    {
      name: 'Catalog - Chest Harness',
      url: `${baseUrl}/productos/arneses/modelo-1`,
      expectedTitle: 'Arneses de Pecho',
      expectedDescription: 'arneses de pecho'
    }
  ];

  const results = [];

  for (const testPage of testPages) {
    console.log(`\n📋 Verificando: ${testPage.name}`);
    console.log(`   URL: ${testPage.url}`);
    
    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      
      // Navegar a la página
      await page.goto(testPage.url, { waitUntil: 'domcontentloaded' });
      
      // Esperar a que React inyecte meta tags y JSON-LD (SPA)
      await page.waitForSelector('script[type="application/ld+json"]', { timeout: 8000 }).catch(() => {});
      await new Promise(r => setTimeout(r, 300));
      
      // Extraer información de SEO
      const seoData = await page.evaluate(() => {
        const result = {
          title: document.title,
          meta: {},
          structuredData: []
        };

        // Meta tags
        document.querySelectorAll('meta').forEach(meta => {
          const name = meta.getAttribute('name') || meta.getAttribute('property');
          const content = meta.getAttribute('content');
          if (name && content) {
            result.meta[name] = content;
          }
        });

        // Structured Data (JSON-LD)
        document.querySelectorAll('script[type="application/ld+json"]').forEach(script => {
          try {
            result.structuredData.push(JSON.parse(script.textContent));
          } catch (e) {
            result.structuredData.push({ error: e.message });
          }
        });

        // Canonical URL
        const canonical = document.querySelector('link[rel="canonical"]');
        if (canonical) {
          result.canonical = canonical.getAttribute('href');
        }

        // Favicon
        const favicon = document.querySelector('link[rel="icon"]');
        result.hasIcon = !!favicon;

        return result;
      });

      // Verificaciones
      const checks = {
        hasTitle: seoData.title.length > 0,
        hasDescription: !!seoData.meta['description'],
        hasOGTitle: !!seoData.meta['og:title'],
        hasOGDescription: !!seoData.meta['og:description'],
        hasOGImage: !!seoData.meta['og:image'],
        hasTwitterCard: !!seoData.meta['twitter:card'],
        hasCanonical: !!seoData.canonical,
        hasStructuredData: seoData.structuredData.length > 0,
        hasIcon: seoData.hasIcon,
        langAttribute: (await page.getAttribute('html', 'lang')) !== null,
        titleContains: seoData.title.includes(testPage.expectedTitle)
      };

      const passedChecks = Object.values(checks).filter(v => v).length;
      const totalChecks = Object.keys(checks).length;

      results.push({
        page: testPage.name,
        url: testPage.url,
        seoData,
        checks,
        score: `${passedChecks}/${totalChecks}`
      });

      // Imprimir resultados
      console.log(`   ✅ Title: ${seoData.title}`);
      console.log(`   ✅ Description: ${seoData.meta['description']?.substring(0, 60)}...`);
      console.log(`   ${checks.hasOGTitle ? '✅' : '❌'} Open Graph Title`);
      console.log(`   ${checks.hasOGImage ? '✅' : '❌'} Open Graph Image`);
      console.log(`   ${checks.hasCanonical ? '✅' : '❌'} Canonical URL: ${seoData.canonical}`);
      console.log(`   ${checks.hasStructuredData ? '✅' : '❌'} Structured Data (${seoData.structuredData.length} tipos)`);
      console.log(`   ${checks.hasIcon ? '✅' : '❌'} Favicon`);
      console.log(`   ${checks.langAttribute ? '✅' : '❌'} HTML lang attribute`);
      console.log(`   📊 Score: ${passedChecks}/${totalChecks}`);

      // Mostrar datos estructurados
      if (seoData.structuredData.length > 0) {
        console.log(`   📦 Structured Data types: ${seoData.structuredData.map(s => s['@type']).join(', ')}`);
      }

      await context.close();
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
      results.push({
        page: testPage.name,
        url: testPage.url,
        error: error.message,
        score: '0/11'
      });
    }
  }

  await browser.close();

  // Resumen final
  console.log('\n\n' + '='.repeat(60));
  console.log('📊 RESUMEN DE VERIFICACIÓN DE SEO');
  console.log('='.repeat(60));

  results.forEach(result => {
    const scoreStr = result.score || 'Error';
    console.log(`\n${result.page}`);
    console.log(`  URL: ${result.url}`);
    console.log(`  Score: ${scoreStr}`);
  });

  console.log('\n' + '='.repeat(60));
  console.log('✅ Verificación completada');
  console.log('='.repeat(60));
}

// Esperar a que el servidor esté disponible
async function waitForServer(url, maxAttempts = 5) {
  console.log(`⏳ Esperando que el servidor esté listo en ${url}...`);
  
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        console.log('✓ Servidor listo!\n');
        return true;
      }
    } catch (e) {
      console.log(`  Intento ${i + 1}/${maxAttempts}... ${e.message}`);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
  console.log('\n⚠️  El servidor no respondió. Asegúrate de ejecutar: npm run dev\n');
  throw new Error('Servidor no disponible');
}

// Ejecutar
(async () => {
  try {
    const useLocal = process.argv.includes('--local');
    const baseUrl = useLocal ? 'http://localhost:5173' : 'https://demo-low-ecommerce.netlify.app';
    
    console.log(`🌐 Usando URL: ${baseUrl}\n`);
    
    if (useLocal) {
      await waitForServer(baseUrl);
    }
    
    await verifySEO(baseUrl);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
