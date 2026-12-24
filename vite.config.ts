import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'
import { fileURLToPath } from 'url'

// 👇 Estas dos líneas reemplazan __dirname
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'), // ✅ Ahora sí funcionará en Netlify
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Librerías en bloques separados: cambian poco, así el navegador las mantiene
        // en caché entre despliegues y solo descarga de nuevo el código de la app
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          query: ['@tanstack/react-query', 'zod'],
        },
      },
    },
  },
})
