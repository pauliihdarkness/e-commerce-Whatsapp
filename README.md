# Arneses

Este repositorio alberga un proyecto web para la gestión y visualización de arneses, pensado para un flujo *cliente/vendedor*.

## Estructura principal

- **Cliente/**: Una aplicación front-end (React + Vite) para mostrar catálogos, productos y contenido público.
- **Vendedor/**: Una aplicación interna (React + Vite) para administrar productos, precios, categorías y otros datos del catálogo.

## Objetivo

Proveer una plataforma donde:

- Los **clientes** pueden navegar por catálogos de arneses y productos relacionados.
- Los **vendedores** pueden administrar el inventario, precios y contenido mostrado en el sitio del cliente.

## Cómo comenzar

### Cliente

1. Entrar al directorio `Cliente/`
2. Instalar dependencias: `npm install`
3. Ejecutar en modo desarrollo: `npm run dev`

### Vendedor

1. Entrar al directorio `Vendedor/`
2. Instalar dependencias: `npm install`
3. Ejecutar en modo desarrollo: `npm run dev`

## Recursos adicionales

- `TODO.md` contiene tareas pendientes del proyecto.
- Dentro de `Cliente/` y `Vendedor/` hay documentación específica (README, guías, markdowns).

---

**Notas:**
- El proyecto utiliza Vite para ambos subproyectos.
- Mantén actualizadas las dependencias y revisa los archivos de configuración en cada carpeta (`vite.config.js`, etc.).
