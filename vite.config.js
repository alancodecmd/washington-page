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
        inglesGeneral: resolve(import.meta.dirname, 'ingles-general/index.html'),
        conversacion: resolve(import.meta.dirname, 'conversacion/index.html'),
        inglesParaViajeros: resolve(import.meta.dirname, 'ingles-para-viajeros/index.html'),
        ingresoUniversitario: resolve(import.meta.dirname, 'ingreso-universitario/index.html'),
        preparacionDeExamenes: resolve(import.meta.dirname, 'preparacion-de-examenes/index.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
})
