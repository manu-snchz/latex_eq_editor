<div align="center">

# Latex equation editor

**Construye ecuaciones LaTeX pulsando botones y expórtalas como imagen o como un video sin pixelar.**

[![Demo en vivo](https://img.shields.io/badge/demo-en%20vivo-0e5a6b?style=for-the-badge)](https://manu-snchz.github.io/latex_eq_editor/)
![Sin dependencias](https://img.shields.io/badge/build-no%20necesita-444?style=for-the-badge)
![MathJax 3](https://img.shields.io/badge/MathJax-3.2.2-b4ac97?style=for-the-badge)

**[→ Abrir el editor](https://manu-snchz.github.io/latex_eq_editor/)**

<img src="docs/editor.png" alt="Captura del editor con las ecuaciones de Maxwell" width="860">

</div>

---

## ¿Qué es?

Un editor de ecuaciones que funciona 100 % en el navegador. No hace falta saber LaTeX: eliges los símbolos y las
estructuras en la barra de botones y el código se escribe solo. Cuando la ecuación está lista, la descargas como
PNG de alta resolución o como SVG vectorial.

No hay servidor, cuentas ni límites: es HTML, CSS y JavaScript estáticos, ideal para alojarlo en GitHub Pages
y usarlo desde cualquier dispositivo.

## Características

| | |
|---|---|
| **Barra de botones** | 14 categorías: básico, griegas, operadores, relaciones, flechas, conjuntos y lógica, funciones, acentos y fuentes, delimitadores, cálculo, estructuras, física e ingeniería, química y formato. |
| **Matrices y tablas** | Editor visual de matrices (paréntesis, corchetes, llaves, determinante, aumentada), tablas con bordes y alineación, sistemas de ecuaciones lineales, funciones a trozos y ecuaciones alineadas. |
| **Biblioteca de ecuaciones** | Más de 150 ecuaciones clásicas (álgebra, cálculo, física, electrónica y señales, química, probabilidad…) con buscador. |
| **Idioma de los operadores** | Elige Español, English, Português, Italiano o Français: `\lim`, `\sin`, `\tan`, `\max`… se dibujan como *lím*, *sen*, *tg*, *máx*… tanto en pantalla como en el PNG/SVG. `\bmod`, `\pmod` y `\mod` pasan a *mód* en español. El LaTeX que escribes no cambia. |
| **Escritura cómoda** | Al escribir `{`, `(` o `[` se añade solo el cierre; escribir el cierre lo salta, `Retroceso` borra el par vacío y, con texto seleccionado, lo envuelve. Se puede desactivar con la casilla del editor. |
| **Color y tamaño** | Aplícalos al texto seleccionado desde la barra. |
| **Exportación nítida** | PNG a calidad normal (×2), alta (×4) o máxima (×8), SVG vectorial, copiar imagen, copiar LaTeX y copiar enlace. Fondo transparente, blanco o de otro color. |
| **Animación a vídeo** | El botón *Animar* escribe la ecuación trazo a trazo, al estilo de Manim (contorno y después relleno), o la hace aparecer. Se exporta a MP4 o WebM según el navegador, a 720p o 1080p y 30 o 60 fps, sin instalar nada. |
| **Mis fórmulas** | Guarda tus ecuaciones en el navegador, con búsqueda y copia de seguridad `.json`. |
| **Modo claro y oscuro** | Sigue el tema de tu sistema. |
| **Diseño** | Tipografía Lora, papel cálido con tinta azul y detalles en siena; el resultado se muestra sobre papel cuadriculado, como en un cuaderno. |

<table>
  <tr>
    <td width="50%"><img src="docs/matrices.png" alt="Editor de matrices"><br><sub><b>Matrices y tablas</b> con vista previa en vivo</sub></td>
    <td width="50%"><img src="docs/ecuaciones.png" alt="Biblioteca de ecuaciones"><br><sub><b>Biblioteca</b> de 150 ecuaciones por categorías</sub></td>
  </tr>
</table>

## Cómo se usa

1. **Pulsa los botones** de la barra para insertar símbolos y estructuras. Si seleccionas texto antes, el botón lo mete dentro (en `\frac` va al numerador, en `\sqrt` bajo la raíz…). `Tab` salta al siguiente hueco `{}`.
2. **Inserta bloques completos** con *Matrices y tablas* o *Ecuaciones*.
3. **Revisa el resultado** a la derecha y ajusta tamaño, calidad, color y fondo.
4. **Descarga** el PNG o el SVG, o copia la imagen directamente al portapapeles.

### ¿Por qué no se pixela?

La ecuación se dibuja con [MathJax](https://www.mathjax.org/) como gráfico vectorial (SVG). Al exportar a PNG, el
navegador rasteriza ese vector directamente al tamaño final (por ejemplo ×4), en lugar de ampliar una imagen pequeña.
Por eso los bordes salen limpios. El SVG se puede escalar sin límite en Word, Inkscape, Illustrator o Figma.

### Atajos

| Atajo | Acción |
|---|---|
| `Ctrl/⌘` + `S` | Guardar en *Mis fórmulas* |
| `Ctrl/⌘` + `Shift` + `S` | Guardar como nueva |
| `Ctrl/⌘` + `E` | Descargar PNG |
| `Tab` | Saltar al siguiente hueco `{}` |

## Usarlo en local

No abras `index.html` con doble clic: el navegador bloquea la carga de las extensiones de MathJax. Sirve la carpeta:

```bash
python3 -m http.server 8000
# y abre http://localhost:8000
```

## Publicarlo en GitHub Pages

1. Sube el repositorio a GitHub.
2. En **Settings → Pages**, elige *Deploy from a branch*, rama `main` y carpeta `/ (root)`.
3. En un par de minutos estará disponible en `https://<usuario>.github.io/<repositorio>/`.

MathJax va incluido en [`vendor/mathjax`](vendor/mathjax), así que la página no depende de ninguna CDN y funciona sin conexión.

> **Nota sobre la caché:** `index.html` carga `style.css`, `data.js` y `app.js` con un parámetro de versión (`?v=9`).
> Si modificas alguno de ellos, súbelo (`?v=10`, `?v=11`…) para que los navegadores descarguen la versión nueva.

## Estructura del proyecto

```
├── index.html        Estructura de la página
├── style.css         Estilos (claro y oscuro)
├── data.js           Botones de cada categoría y biblioteca de ecuaciones
├── app.js            Editor, vista previa, matrices/tablas, exportación y biblioteca
├── anim.js           Animación de la ecuación y grabación de vídeo
├── fonts/            Lora (woff2, redonda y cursiva) y su licencia OFL
├── vendor/mathjax/   MathJax 3.2.2 (tex-svg y extensiones)
└── docs/             Capturas del README
```

## Personalizar

Todo el contenido de los botones está en [`data.js`](data.js).

**Añadir una ecuación a la biblioteca**, en la lista `EQUATIONS`: `[categoría, nombre, código LaTeX]`.

```js
['Física', 'Ley de Hooke', String.raw`F=-kx`],
```

**Añadir un botón**, en el grupo de la categoría que quieras dentro de `PALETTE`. En el fragmento, `@@` marca dónde
queda el cursor (o el texto seleccionado) y `{}` crea un hueco al que se salta con `Tab`.

```js
String.raw`\frac{@@}{}`,
```

## Compatibilidad

Funciona en las versiones recientes de Chrome, Edge, Safari y Firefox. «Copiar imagen» necesita HTTPS (GitHub Pages
lo es) y un navegador con soporte del portapapeles de imágenes. Las fórmulas guardadas viven en el navegador donde
las creas; para pasarlas a otro dispositivo usa *Exportar copia* e *Importar*.

## Créditos

Tipografía [Lora](https://github.com/cyrealtype/Lora-Cyrillic) de Cyreal, bajo licencia SIL Open Font License 1.1 (ver [`fonts/OFL.txt`](fonts/OFL.txt)).

Renderizado con [MathJax](https://github.com/mathjax/MathJax) 3.2.2, distribuido bajo licencia Apache 2.0
(ver [`vendor/mathjax/LICENSE`](vendor/mathjax/LICENSE)).
