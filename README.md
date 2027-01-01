# Kaladhon · La reliquia desaparecida

Demo web de rol por turnos. Abre **Kaladhon-visual.html** con un navegador moderno. El archivo incluye Phaser, imágenes y efectos. Las fuentes web tienen alternativas si no hay conexión.

## Jugar y conservar partidas

Usa WASD o flechas para moverte, E o espacio para interactuar y M o Esc para abrir el menú. El guardado del navegador es local. Antes de cambiar de archivo, navegador o dirección web, exporta la partida desde **Menú → Partida**. Usa **Importar partida** en la nueva versión. No subas tus partidas a GitHub.

En la plaza de Arthanys, busca al mercader a la derecha y la higuera a la izquierda de la hoguera. Habla con el guardia junto a la salida sur para obtener otro encargo.

## Editar y generar la demo

Esta versión se reconstruyó a partir de la exportación HTML de la demo. Conserva identificadores abreviados y un paquete de Phaser ya compilado. El código de juego vive en archivos JavaScript que comparten un módulo de navegador. Si se recupera el proyecto TypeScript original, comparar primero los cambios acumulados.

1. Edita los archivos de trabajo. Evita modificar directamente el HTML generado.
2. Desde la raíz, ejecuta `python build.py` con Python 3.9 o posterior. En macOS o Linux también funciona `python3 build.py`. No requiere instalar paquetes.
3. Abre el HTML y comprueba `python build.py --check`. Guarda los cambios de código y el HTML juntos en la misma rama.

| Archivos | Contenido |
| --- | --- |
| src/index.html | Plantilla y orden de carga. Las marcas con doble arroba insertan archivos. |
| src/maps.js, src/content.js | Mapas de casillas, objetos, habilidades, encuentros y textos. |
| src/scenes.js, src/effects.js, src/battle.js | Escenas Phaser, animaciones y turnos. |
| src/game.js, src/player.js | Progreso, movimiento, interacción y coordinación. |
| src/market.js, src/inventory.js, src/widgets.js | Comercio, mochila, equipo y utilidades. |
| src/quests.js, src/menu.js, src/storage.js | Encargos, diario, atlas, menús y guardados. |
| src/audio.js, src/textures.js, assets/ | Audio, carga de imágenes, hojas de sprites y fondos. |
| src/*.css | Estilos por pantalla. |
| vendor/ | Phaser 3.90.0 incluido en la demo y licencia MIT. |

Para sustituir una imagen, conserva su tamaño de celda o actualiza el registro de texturas. Para añadir un nivel, mantén únicos los nombres de cofres y encuentros y comprueba las entradas y salidas en ambos sentidos. El validador de partidas comprueba que el mapa esté registrado. Conserva las claves de progreso de las partidas antiguas.

## Herramientas opcionales

- `python tools/art.py` requiere Pillow. Regenera los PNG de Dongar, las afueras, la cueva, la atalaya, la verja, el mercader y el guardia. Sobrescribe esos recursos. Ejecuta build.py después.
- `python tests/test_systems.py` comprueba guardados, colisiones, combate, niveles e inventario sobre el HTML generado. Requiere Playwright para Python y Chromium.
- `python tests/smoke.py Kaladhon-visual.html` requiere Playwright para Python y Chromium (el de /usr/bin/chromium, el de CHROMIUM_PATH o el de Playwright). Ejecutar solo con código de confianza en un entorno de prueba aislado. Usa una partida temporal y el modo #qa para probar comercio, encargos, guardado, sonido, combate y escenas. Las capturas van a /tmp.

## Colaboración

Usa main como referencia estable. Para cada cambio crea una rama desde la última versión integrada, incluye el HTML regenerado y revisa las diferencias antes de incorporarlas. Los nuevos niveles de Claude y las revisiones de Codex deben partir del mismo estado. No intercambies solo copias sueltas del HTML como fuente de desarrollo.

El mapa de Corvadan es esquemático. Los precios de reventa y los encargos son propuestas para la demo. El arte del mapa, el sonido y las reglas de combate pueden seguir evolucionando sin cambiar el formato de las partidas.

## Interiores de Arthanys · 0.3.1

Desde la hoguera avanza a la izquierda hacia la casa de tejado azul al norte de la calle (posada). Al este, frente al mercado, está la tienda de tejado rojo. La taberna está junto a la higuera, al este de la posada. Habla con los dos clientes junto a las mesas. Hay una vivienda al oeste del castillo. El archivo queda al noreste, a la derecha del castillo. Busca los rombos dorados y pulsa E, espacio o el control de interacción. Dentro, usa el mueble de la izquierda y examina las notas a la derecha. Sal por el rombo del sur.

Se conservan los guardados de 0.2.1. Si quieres regresar a esa versión, guarda y exporta en el exterior antes de cambiar de HTML. Las versiones anteriores desconocen los interiores.

Para regenerar los fondos de pixel art, ejecuta python tools/rooms.py con Pillow y luego python build.py. La compilación normal usa los PNG incluidos. Ejecuta python tests/test_rooms.py con las mismas dependencias que tests/test_systems.py.

## Habitantes de Arthanys · 0.3.2

Acércate a la panadera, la tejedora, el mensajero, el porteador o el aprendiz y pulsa E cuando aparezca el aviso. Tienen prioridad los servicios y puertas si ambos están al alcance. Los vecinos dejan pasar a Roghan. Sus rutas se reinician al regresar a la plaza y se detienen con la opción de movimiento reducido.

Para regenerar las animaciones de exploración ejecuta python tools/people.py con Pillow, después python build.py. Comprueba los recorridos con python tests/test_people.py.

## Puerto Gaviota · 0.4.0

Elige **Nueva partida** para comenzar desde cero. Exporta antes cualquier progreso que desees conservar. Continúa por la calle al norte hasta el correo real de verde, marcado con «!». Rodea los puestos por la izquierda para llegar al muelle. Pulsa E en los rombos junto al agua para contemplar las velas. Desde la lonja, avanza al este y sigue el camino hacia el sur. Interactúa con el rombo del sureste para salir al Camino Real. El rombo del extremo oeste de la plaza permite volver.

La demo permite invitar al guerrero y al hechicero de la plaza tras llegar a la capital. Para seguir solo, evita hablar con ellos. El viaje entre las ciudades es directo hasta que se construya el siguiente nivel.

Ejecuta python tests/test_harbor.py para verificar el inicio, las rutas conectadas, el bloqueo de la salida, la inspección de los barcos, la recuperación del guardado y el viaje. El recorrido de tests/smoke.py prepara existencias y dinero para probar el sistema comercial.

## 0.4.1 · Casa familiar

En una partida nueva, habla con Taren a la derecha para aceptar el encargo opcional. Sal al sur y sigue la calle al norte. Desde la lonja, gira al este y sube por el paso de la derecha hasta el taller de velas. Regresa por la calle del mercado y ve al oeste hasta las barcas. Busca el rombo turquesa en cada etapa. El progreso se conserva en el diario. Para volver a casa, usa el rombo junto al tendedero en la calle sur de la lonja.

Se conserva el esquema 1. Las partidas de 0.4.0 pueden visitar la casa sin reiniciar. El volumen de efectos controla el sonido del mar. Las pruebas de tests/test_harbor.py cubren también el encargo. Para regenerar los sprites familiares se usa python tools/family.py con Pillow.

## 0.4.2 · La cuenta de la sal

La escena familiar solo aparece al comenzar una partida. Puedes omitirla. Las conversaciones se avanzan con E, Espacio o Seguir. Roghan comienza solo, con las manos vacías y sin dinero.

Desde casa ve al norte, gira al oeste en la lonja y busca la puerta del almacén cerca de la rampa. La encargada tiene un trabajo. Pesa la sal en la balanza de la derecha y lleva la cuenta a la comerciante del puesto azul, al este del correo. Vuelve a hablar con ella para comerciar. La recompensa solo se cobra una vez. Los rombos ámbar indican este encargo y los turquesa el de Taren. Ambos son opcionales.

Ejecuta python tests/test_harbor.py -v en la raíz para probar las tres rutas. La nueva zona usa src/wharf.js y assets/almacen.png. Conserva una copia de la partida previa antes de pasar a una versión anterior, que no conoce el mapa del almacén.

La prueba opcional node tests/port_paths.cjs recorre el suelo del puerto, la casa y el almacén usando el movimiento de Roghan y comprueba el alcance de las interacciones.

## 0.5.0 · Camino Real

Tras recibir la convocatoria, sal por el sureste de Puerto Gaviota. La calzada va al este. El sendero del norte lleva a la hortelana y su pozo. Puedes aceptar el encargo antes de llegar al puente o al volver desde la capital.

En el puente, pulsa E junto al carretero. Con Roghan solo, concentra los ataques en un bandido hasta derrotarlo. Cruza hacia el arco de la muralla. Las partidas que ya alcanzaron la capital encontrarán el paso despejado.

Prueba el trayecto con `python tests/test_harbor.py Harbor.test_port -v` y la conectividad con `node tests/port_paths.cjs`. Las versiones anteriores no reconocen map_real.

## 0.5.1 · La convocatoria

En el extremo oriental del puente continúa hasta la guardia de la muralla. Tras entrar en la capital, busca al capitán en la taberna occidental. En el archivo del noreste lee el registro de la izquierda y vuelve al castillo. El objetivo y el diario indican el siguiente paso. Para comprobar la secuencia ejecuta `python tests/test_audience.py -v`.

## 0.6.0 · Castillo de Arthanys

Accede por la guardia del norte de la plaza después del parte y el registro. En el vestíbulo, la cocina queda a la izquierda, el salón real en el centro y la galería a la derecha. Cruza la galería para visitar el consejo. El caldo restaura al grupo. Acércate al trono para recibir la misión y regresa a la plaza por la salida sur del vestíbulo.

Regenera las salas con `python tools/palace.py` y Pillow. Verifica los accesos con `node tests/port_paths.cjs` y el viaje completo desde la plaza con `python tests/test_audience.py -v`.

## 0.6.1 · Las alas del castillo

Las puertas de las paredes laterales del vestíbulo dan a la enfermería al oeste y al jardín medicinal al este. Habla con la sanadora para iniciar **Un respiro para la ronda**. Examina los tres arriates desde el pasillo y regresa a la enfermería. El diario conserva la pista. El encargo es opcional y no condiciona la audiencia.

El castillo tiene siete salas. Para regenerarlas ejecuta `python tools/palace.py`. La prueba `python tests/test_audience.py -v` incluye la misión y la comprobación de escala del rey.

## 0.6.2 · Escenas y retratos

Para revisar la colocación de personajes, ejecuta `python tests/test_staging.py -v`. La prueba cubre la tienda de Arthanys, la lonja de Puerto Gaviota y dos formas de llegar al carro, con y sin movimiento reducido. La prueba `python tests/test_harbor.py Harbor.test_port -v` incluye el combate y el regreso al puerto.

## 0.6.3 · Túnica de lino

En Menú → Ajustes → Aspecto de Roghan puedes alternar entre Original y Túnica de lino. El cambio actualiza el autoguardado. Desde 0.6.4, las partidas sin preferencia usan la túnica de lino.

En la plaza de Arthanys, cruza la hierba a la derecha de la taberna o a la izquierda de la tienda. Las hojas se ordenan según la altura de los pies y se mueven al pasar si las animaciones están activadas. Se conservan las colisiones de la higuera, la hoguera y los edificios.

Regenera solo la variante con `python tools/linen.py` y Pillow. Verifica los cambios con `python tests/test_linen.py -v`.

## 0.6.4 · Detalles de Arthanys

La túnica de lino aparece al empezar y al cargar partidas sin una elección previa. Si ya elegiste Original, puedes cambiarlo en Menú → Ajustes → Aspecto de Roghan.

Los encargos se anotan al aceptarlos y permanecen tras completarlos. La archivera se encuentra tras la mesa de la izquierda. Las puertas laterales del vestíbulo conservan sus posiciones y muestran el destino al acercarse. Comprueba los detalles con `python tests/test_city_details.py -v`.

## 0.6.5 · Movimiento y profundidad

El vestíbulo tiene pasillos laterales en ambos muros. Sigue las baldosas hacia la izquierda para entrar en la enfermería o hacia la derecha para salir al jardín medicinal. También puedes pulsar E junto al paso. En Arthanys puedes pasar por detrás de la parte superior de los tejados y rodear las bases de las farolas. Se ha retirado la prueba de hierba alta de la plaza. Ajustes → Animaciones → Reducidas permite omitir los fundidos de combate.

Pruebas específicas en Chromium con Playwright

- `python tests/test_city_details.py -v`
- `python tests/test_linen.py -v`
- `python tests/test_harbor.py Harbor.test_port -v`

## Camino a Myred · 0.7.0

Tras la audiencia, cruza la salida sur de Arthanys. Visita el molino al oeste y explora el desvío oriental antes de cruzar el puente. Cruza la entrada abierta del norte o habla con el guardia para entrar en Myred. Se puede volver por el sur. Las partidas en la etapa de la atalaya conservan el acceso a Dongar.

El terreno de 36 × 78 casillas y las criaturas se regeneran con `python tools/myred.py` (Pillow). Las colisiones, objetos y capas se definen en `src/myred.js`. Ejecuta `python build.py`, `node tests/port_paths.cjs` y `python tests/test_myred.py` para compilar y verificar la ruta.

## Myred · 0.8.0

Si guardaste ante el rastrillo en la 0.7.0, camina hacia el norte. En la ciudad, busca el toldo rojo al oeste. La Jarra Tuerta está al este, junto al callejón. El límite de este capítulo es la mirilla del gremio. Sigue siendo posible regresar al camino por el extremo sur de la avenida.

El mercado y la taberna comparten un generador de ilustraciones y colisiones. Ejecuta `python tools/quarter.py` para regenerar los dos PNG y `src/quarter_layout.js`, seguido de `python build.py`. Las rutas de los personajes y los diálogos están en `src/quarter.js`. Pruebas mediante `node tests/port_paths.cjs` y `python tests/test_myred.py`.
