# Latex equation editor

Editor de ecuaciones LaTeX **con botones**: construyes la fórmula pulsando símbolos y estructuras,
sin tener que saber LaTeX, y la exportas como imagen sin pixelar.

- **Barra de botones** por categorías: básico, griegas, operadores, relaciones, flechas, conjuntos y lógica,
  funciones, acentos y fuentes, delimitadores, cálculo, estructuras, física e ingeniería, química y formato.
  Selecciona texto y pulsa un botón para envolverlo; `Tab` salta al siguiente hueco `{}`.
- **Matrices y tablas**: editor visual de matrices (paréntesis, corchetes, determinante, aumentada…), tablas con
  bordes y alineación, sistemas de ecuaciones lineales, funciones a trozos y ecuaciones alineadas.
- **Biblioteca de 150 ecuaciones** (álgebra, cálculo, física, electrónica y señales, química, probabilidad…) con búsqueda.
- **Color y tamaño** del texto seleccionado desde la barra.
- **Exportación nítida**: PNG (calidad normal ×2, alta ×4 o máxima ×8), SVG vectorial, copiar imagen, copiar LaTeX
  y copiar enlace (la ecuación viaja en la URL). Fondo transparente, blanco u otro color.
- **Mis fórmulas**: guarda ecuaciones en el navegador (`localStorage`), con copia de seguridad `.json`.

## Publicar en GitHub Pages

*Settings → Pages → Deploy from a branch → `main` / `(root)`*. No hay build ni dependencias externas:
MathJax 3.2.2 está incluido en `vendor/mathjax/` (licencia Apache-2.0), así que funciona también sin conexión.

Para probarlo en local, no abras `index.html` con doble clic; usa `python3 -m http.server` y entra en `http://localhost:8000`.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html` | Estructura de la página |
| `style.css` | Estilos |
| `data.js` | Botones de cada categoría y biblioteca de ecuaciones (aquí se añaden más) |
| `app.js` | Lógica: editor, vista previa, matrices/tablas, exportación, biblioteca |
