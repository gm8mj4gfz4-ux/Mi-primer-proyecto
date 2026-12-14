# ATHLETIC OS — primera versión funcional

## Qué incluye
- PWA instalable desde Safari (cuando esté publicada en un hosting HTTPS).
- Inicio, rutinas Push/Pull/Legs/Torso, registro de series, temporizador.
- Historial, volumen y récords básicos.
- Perfil, exportación JSON y almacenamiento local.
- Caché offline mediante Service Worker.

## Cómo probarla
Los service workers requieren HTTPS o localhost. Para probar en un ordenador:
1. Descomprime el ZIP.
2. En la carpeta ejecuta `python3 -m http.server 8000`.
3. Abre `http://localhost:8000` en el navegador.

## Cómo instalarla en iPhone/iPad
1. Publica el contenido de esta carpeta en un hosting HTTPS (por ejemplo, GitHub Pages).
2. Abre la URL publicada en Safari.
3. Pulsa Compartir > Añadir a pantalla de inicio.
4. Abre ATHLETIC OS desde el icono.

## Importante
Esta primera versión guarda datos en el almacenamiento local del navegador/dispositivo. No sincroniza entre iPhone y iPad todavía. Exporta una copia desde Perfil > Exportar copia. No borres los datos del navegador sin hacer copia.
