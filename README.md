# PlanoTeX — editor de ecuaciones LaTeX

Mesa de delineante para ecuaciones: escribes LaTeX, ves el dibujo en una hoja con cotas y cajetín,
lo archivas en tu biblioteca y lo exportas **sin pixelar**.

- **Exportación nítida**: la ecuación se dibuja en vectores (MathJax → SVG) y el PNG se rasteriza
  directamente a la resolución elegida (×1, ×2, ×4, ×8). También puedes descargar el **SVG** vectorial.
- **Archivo de planos**: guarda fórmulas con nombre y etiquetas en el navegador (`localStorage`),
  con búsqueda, duplicar, eliminar con deshacer y copia de seguridad `.json` (exportar/importar).
- **Paleta de símbolos** por categorías, con huecos `{}` (salta con `Tab`) y envoltura de la selección.
- Soporta AMS, `\cancel`, `\color`, `\ce{}` (química), `physics`, etc.
- Opciones: tamaño de letra, margen, color de tinta, fondo transparente/blanco/otro, modo bloque o en línea.
- **Copiar enlace**: la fórmula viaja dentro de la URL (`#t=...`).
- Dos papeles: plano azul y papel de delineante.
- Atajos: `Ctrl/⌘+S` archivar · `Ctrl/⌘+Shift+S` archivar como nuevo · `Ctrl/⌘+E` descargar PNG.

## Publicar en GitHub Pages

1. Sube esta carpeta a un repositorio.
2. *Settings → Pages → Deploy from a branch → `main` / `(root)`*.
3. Abre `https://<usuario>.github.io/<repositorio>/`.

No hay build ni dependencias: es HTML + CSS + JS. MathJax 3.2.2 va incluido en `vendor/mathjax/`
(licencia Apache-2.0), así que funciona también sin conexión. Solo las tipografías de la interfaz
vienen de Google Fonts (si no cargan, usa tipografías del sistema).

> Abre la página desde un servidor (GitHub Pages o `python3 -m http.server`), no con doble clic
> sobre `index.html`, para que el navegador permita cargar las extensiones de MathJax.

## Ten en cuenta

Las fórmulas archivadas son por navegador y dispositivo. Para pasarlas de un equipo a otro usa
*Exportar copia (.json)* e *Importar…*.
