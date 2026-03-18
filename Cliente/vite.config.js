import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5174,
        host: true,           // listen on all network interfaces so subdomain.localhost works
        open: true,
        // cuando se accede por subdominio siempre vendrá en hostname
        // por ejemplo pauladark.localhost
        // Vite mostrará un aviso en consola con la URL completa
    }
})
