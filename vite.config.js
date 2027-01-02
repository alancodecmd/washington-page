import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        testDeNivel: resolve(import.meta.dirname, 'test-de-nivel/index.html'),
        preguntasFrecuentes: resolve(import.meta.dirname, 'preguntas-frecuentes/index.html'),
        inglesParaNegocios: resolve(import.meta.dirname, 'ingles-para-negocios/index.html'),
      },
    },
  },
})
