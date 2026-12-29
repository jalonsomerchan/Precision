# Precisión

Juego de habilidad para un dedo, ratón o lápiz. Incluye 30 pruebas, práctica libre, desafíos de diez pruebas y un reto diario compartido. Los resultados se guardan en este navegador.

## Desarrollo

Con Node 24 y npm, ejecuta desde la raíz

```sh
npm ci
npm run dev
```

Para comprobar la versión de producción

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run preview
```

Playwright arranca Vite Preview en el puerto 4173 si no está activo. Las pruebas de navegador cubren las 30 actividades, arrastre táctil, marcador final, reanudación, estadísticas, cinco tamaños de pantalla y recarga sin conexión.

## GitHub Pages

El flujo de [.github/workflows/pages.yml](.github/workflows/pages.yml) verifica y publica el contenido de dist al subir cambios a master. También admite ejecución manual. El sitio se sirve desde la raíz del dominio.

1. Vincula el repositorio de GitHub como origin y selecciona GitHub Actions en Settings → Pages → Source.
2. Sube la rama master. Comprueba que finaliza el flujo Publicar Precisión.
3. En Settings → Pages, guarda precision.alon.one como dominio personalizado. El archivo public/CNAME se incluye en la compilación. La configuración del dominio en Pages también es necesaria.
4. En la zona alon.one, configura el CNAME de precision hacia el host de Pages de la cuenta propietaria, con formato usuario.github.io y sin ruta del repositorio. Activa HTTPS cuando esté disponible.

## Cloudflare Pages

Como alternativa, conecta la rama master a Pages, usa Node 24, el comando npm run build y el directorio dist. Se incluye wrangler.toml para la salida estática. Asigna el dominio personalizado al proveedor elegido.

## Juego y datos

- El reto diario usa la fecha UTC en formato AAAAMMDD y dificultad normal. Las diez pruebas se extraen sin reemplazo. Se permite repetir el reto y se conserva la mejor puntuación.
- Las coordenadas del tablero se normalizan a 320 × 320. Cada prueba calcula su error. Los factores de dificultad son 0,7, 1 y 1,5. El resultado se limita entre 0 y 100 y se redondea a puntos enteros.
- Los tiempos se miden con performance.now(). Las animaciones decorativas y el sonido se pueden desactivar por separado.
- La partida y las puntuaciones se guardan juntas en IndexedDB mediante Dexie. Al salir durante una prueba, esta vuelve a empezar con la misma variante. Los ajustes se conservan en localStorage. Borrar los datos del sitio elimina el historial.
- La PWA necesita una primera carga con conexión mediante HTTPS o localhost. El service worker guarda los recursos locales. Cuando hay otra versión espera a que se cierren las pestañas de la anterior, sin forzar recargas.

## Estructura

- src/game.ts contiene las definiciones, generadores, respuestas ideales y funciones de error. src/registry.ts añade la vista SVG.
- src/Scene.tsx representa las figuras, demostraciones y resultados. src/Board.tsx gestiona los gestos, los controles y los relojes.
- src/store.ts coordina Zustand y Dexie. src/App.tsx gestiona pantallas, modos y estadísticas.
- Para ampliar el catálogo, añade una definición con el siguiente identificador consecutivo, la categoría, el enunciado y el cálculo de error. Reutiliza los controles y la vista compartidos o añade el comportamiento específico en Board y Scene. Incluye un ideal y una variante de prueba. Vitest recorre automáticamente el catálogo.
