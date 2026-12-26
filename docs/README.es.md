[Volver](../README.md)
[Read in English](README.en.md)

# Portafolio web

Portafolio web con un **estanque interactivo** de inicio: peces koi que nadan solos, un patito que sigue tu cursor, ondas en el agua, faroles y pétalos. Al hacer clic o tocar el agua caen migas y los peces van a comérselas. Está hecho con HTML, CSS y JavaScript.

## Estructura

```
portfolio/
├── index.html
├── README.md                  (mi presentación)
├── assets/
│   ├── css/style.css
│   └── js/main.js
└── docs/
    ├── README.es.md           (este archivo)
    ├── README.en.md
    └── img/portfolio-banner.svg
```

## Ver el sitio en tu computador

- **Doble clic en `index.html`**: funciona.
- **Con un servidor local** (recomendado, es lo más parecido a GitHub Pages). Abre una terminal en la carpeta donde está `index.html` y escribe:
  - Windows: `py -m http.server 8000`
  - Mac / Linux: `python3 -m http.server 8000`

  Luego abre <http://localhost:8000> en el navegador.

Necesitas internet para cargar las tipografías de Google Fonts.

## Publicar en GitHub Pages

1. Sube la carpeta al repositorio (por ejemplo `portafolio`).
2. En GitHub: **Settings → Pages**, rama `main`, carpeta `/ (root)`.
3. Tu página queda en `https://TU-USUARIO.github.io/portafolio/`.

Todas las rutas son relativas (`assets/...`), así que funciona dentro de una subcarpeta sin cambiar nada.

## Idiomas

La página detecta el idioma del navegador (español si empieza con «es», inglés en cualquier otro caso) y tiene un botón **EN / ES** en el menú. Recuerda la elección de cada persona.

Los textos en los dos idiomas están en el bloque `TEXTOS` de `assets/js/main.js`. **Edita ahí tus textos**: lo que escribas dentro de `index.html` es solo el respaldo mientras carga la página, y se reemplaza por lo que diga `TEXTOS`.

Para agregar una frase bajo tu nombre: en `index.html`, dentro de `<div class="title">`, agrega `<p data-i18n="frase"></p>` y en `TEXTOS` (en `es` y en `en`) agrega `frase: 'tu texto'`.

## Personalizar

| Quiero cambiar... | Dónde |
| --- | --- |
| Mi nombre | `<h1>` y `<title>` en `index.html` |
| Proyectos, «Sobre mí» y demás textos | Bloque `TEXTOS` en `assets/js/main.js` |
| Mi correo | Enlace `.mail` en `index.html` |
| Colores del sitio | Variables de `:root` en `assets/css/style.css` |
| Cantidad de peces | El número `6` en `for (let i = 0; i < 6; i++)` de la sección Peces |
| Colores de los peces | La lista `PAL` |
| Forma del pez | La lista `prof` |
| Qué tan rápido nadan | `this.v` en el constructor de `Fish` |

## Conceptos de matemática que usa

| Concepto | Para qué sirve aquí |
| --- | --- |
| `Math.sin` / `Math.cos` | Movimientos que van y vienen (luces, pato, faroles, ondulación de los peces) |
| `Math.atan2(dy, dx)` | Calcular el ángulo hacia un objetivo (comida, cursor) |
| `Math.hypot(dx, dy)` | Distancia entre dos puntos (Pitágoras) |
| Normalizar ángulos | Girar por el camino corto y no dar vueltas de más |
| Interpolación (lerp) | Suavizar giros y movimientos: acercarse una fracción cada cuadro |
| Vector perpendicular `(-sin, cos)` | Dibujar los lados del pez y desplazar segmentos |
| Decaimiento exponencial `a *= .975` | Desvanecer las ondas |
| Operador `%` | Hacer algo cada cierto número de cuadros |

## Accesibilidad

- Respeta la preferencia del sistema de **reducir movimiento**.
- La animación se pausa cuando el estanque no está a la vista.
- El canvas está oculto para lectores de pantalla; el contenido real es texto normal.

## Créditos

Idea inspirada en un video de Instagram sobre un portafolio con forma de estanque. El código y los dibujos están hechos desde cero, con un poco de ayuda de Claude en la documentación y en la parte matemática más compleja.