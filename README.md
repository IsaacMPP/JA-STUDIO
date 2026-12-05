# JA Studio 0.4.2 — Windows 11 x64

Aplicación de escritorio de proyección audiovisual para clubes JA, basada en el Manual de Ceremonias de Clubes JA, UMSE 2026 (p. 6–37). No es un producto oficial de la Unión.

## Instalación
Descarga el instalador o el ejecutable portable del artefacto **JA-Studio-Windows-x64** en [Actions](https://github.com/IsaacMPP/JA-STUDIO/actions). Descomprime el ZIP del artefacto; ejecuta el archivo nsis para instalar o el portable para usar sin instalación. Son binarios sin firma digital; Windows puede mostrar SmartScreen. Verifica origen antes de ejecutarlos.

## Interfaz 0.3
Panel de control reescrito en Svelte 5 + TypeScript, inspirado en la organización de FreeShow. Biblioteca visual, navegación lateral, vistas previa/en vivo, cola y notas, barra de audio. Se conserva el motor Electron y el almacenamiento local. No se reutiliza código de FreeShow.

## Himnario adventista
Abre Himnario en el menú lateral y pulsa Vincular himnario. Selecciona la carpeta raíz; se recorren subcarpetas, sin copiar archivos. Se catalogan videos MP4/WebM/MOV, audio MP3/WAV/M4A/OGG/AAC e imágenes PNG/JPG/WebP/GIF. La versión 0.4.1 consulta los atributos reales de los archivos y admite el catálogo de formatos antiguos (WMV, AVI, MPG/MPEG y otros), con aviso si su reproducción puede requerir conversión a MP4 H.264/AAC. El panel de diagnóstico muestra extensiones, archivos encontrados y errores de lectura. La reproducción depende del códec. Los nombres como 001 - Título.mp4 o Himno 001 - Título.mp4 se ordenan y buscan por número. Cada archivo puede agregarse al programa. Las pistas de audio usan el reproductor independiente. No se incluyen letras ni se importan PDF, PowerPoint o formatos propietarios; las letras visibles deben estar en tus videos o imágenes.

La versión 0.4.2 incluye Seleccionar archivos (Ctrl+A en el selector de archivos) para vincular referencias individuales sin depender del escaneo de carpetas. Las referencias se conservan localmente y no se copian los medios. El diagnóstico muestra la ruta resuelta y las entradas enumeradas. La opción Quitar referencias manuales no borra archivos.

## Uso
1. En Windows configura las pantallas en modo Extender (Win+P).
2. Vincula la carpeta que contiene AVENTUREROS, BANDERA MEXICANA, CONQUISTADORES, GUIAS MAYORES, JA y los audios de raíz. No se sube nada.
3. Selecciona el monitor secundario y abre la salida. La vista previa no modifica la salida.
4. Carga la ceremonia, revisa sus pasos y tiempos; selecciona y proyecta. Las filas pendientes requieren asociar un recurso mediante Editar. Flechas izquierda/derecha avanzan y proyectan; F9 proyecta; F10 alterna negro.
5. Crea aspirantes y diapositivas; selecciónalos en contenido personalizado y añade al programa. Reordena las filas por clase. Las fotos se guardan localmente.
6. Los audios se reproducen por separado; detenerlos explícitamente cuando corresponda.

## Alcance
22 rutas exactas del inventario, exploración de medios adicionales, 8 plantillas (incluye variantes), edición y guardado local de un programa, selección de pantalla, imágenes y video, audio independiente, pantalla negra, registro de aspirantes y diapositivas básicas. Los recursos que faltan quedan pendientes. No se han incluido los archivos oficiales ni el PDF en el repositorio público.

Pendiente: pruebas reales en Windows 11/proyector, catálogos completos de Biblia e himnario, editor avanzado, importación Excel, múltiples salidas simultáneas, gestión de varios programas, exportación, firma del instalador. Las vistas previas de video no están sincronizadas con el tiempo de la salida. Los modelos de días mundiales incluyen bloques de honores que se preparan por separado. Las notas de discrepancias en las páginas 24/29 y 27/34 requieren confirmación local; no se sustituyen archivos. La aplicación no certifica aspirantes.

## Desarrollo
Node.js 22 o posterior. `npm install`, `npm test`, `npm start`. En Windows: `npm run build:win`. Salida: dist/. GitHub Actions utiliza un runner Windows para generar NSIS y portable. No se requieren Node.js ni internet para utilizar los ejecutables empaquetados.
