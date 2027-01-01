# Historial

## 0.8.1 · Dos rutas hacia Myred

- La laguna amplía el camino hacia el sur. La senda oriental y la pasarela de madera permiten evitar la calzada y el puente de piedra.
- Acceso abierto con control del gremio, lluvia sobre las calles y seis clientes nuevos en La Jarra Tuerta. Animaciones reducidas desactiva la lluvia.

## 0.8.0 · Barrio del mercado de Myred

- Acceso desde el rastrillo, avenida con patrullas, mercado de segunda mano, callejones y taberna La Jarra Tuerta.
- Investigación del inventario, encargo La gaviota de latón y venta de pociones. Se conserva el estado umbral_myred de la versión anterior.

## 0.7.0 · Camino a Myred

- Ruta desde Arthanys hasta las puertas de Myred, molino animado, encargo opcional, campamento y escondite.
- Zorak y Darnak con animaciones, bestiario y embestida anticipada. Diario, atlas y guardado adaptados.

## 0.6.6 · Pasillos del vestíbulo

- Muros laterales abiertos con baldosas continuas. Se puede cruzar caminando por ambas filas o usando el botón de interacción.

## 0.6.5 · Movimiento y profundidad

- Roghan de lino con perfil, pisada y cadencia revisados. Fundidos de entrada y salida de combate, opcionales mediante Animaciones.
- Bases de farolas sólidas, paso parcial bajo diez tejados y colisiones con viandantes. La hierba alta se reserva para otros mapas.
- Pasillos laterales abiertos en el vestíbulo.

## 0.6.4 · Detalles de Arthanys

- La archivera atiende el registro y las farolas se ordenan por la posición de su base.
- El diario muestra los encargos aceptados y completados.
- Trono con asiento, respaldo y reposabrazos. Puertas laterales de madera sin símbolos.
- Túnica de lino por defecto. Se conserva la selección explícita del aspecto original.

## 0.6.3 · Túnica de lino

- Variante opcional de Roghan con brazos de piedra al descubierto y cinturón sin hebilla. Disponible en Ajustes.
- Prueba de hierba transitable en cuatro arbustos junto a la taberna y la tienda de Arthanys.

## 0.6.2 · El asalto del puente y los comerciantes

- Roghan deja espacio y los dos bandidos entran por el sur, a su derecha. Su derrota levanta polvo de la calzada.
- Mercader detrás del mostrador de Arthanys y puesto de Puerto Gaviota con espacio propio.
- Retratos de rostro en conversaciones y tiendas. Se mantienen los textos de objetos y narración sin retrato.

## 0.6.1 · Las alas del castillo

- Puertas laterales en el vestíbulo hacia la enfermería y el jardín medicinal.
- Encargo opcional Un respiro para la ronda, con pistas, diario y recompensa de 18 monedas.
- Tharkanar I recupera su sprite animado a escala de los demás habitantes.

## 0.6.0 · Castillo de Arthanys

- Vestíbulo, salón real, cocina, galería de armas y cámara del consejo.
- Guardia en la plaza y audiencia con Tharkanar I en el trono. Caldo reparador, conversaciones y objetos examinables.

## 0.5.1 · La convocatoria

- Control de la guardia en la puerta de Arthanys. Parte del asalto en la taberna y registro del fin del permiso en el archivo.
- Flecha de madera compartida con el puerto. Encuadre más amplio del Camino Real y escala compensada de personajes.

## 0.5.0 · Camino Real

- Calzada entre Puerto Gaviota y Arthanys con granjas y bifurcación.
- Rescate en el puente, dos bandidos y combate diurno.
- Encargo opcional Agua para la huerta, con recompensa de 12 monedas.

## 0.4.2 · La cuenta de la sal

- Prólogo familiar con retratos e indicador de hablante. Se puede omitir.
- Almacén al oeste, comerciantes y encargo opcional de 15 monedas. La lonja vende provisiones.
- Nuevos habitantes y señales, espuma en la rampa y pasos ampliados. El correo pierde su marca tras entregar la convocatoria.

## 0.4.1 · El primer viaje de Taren

- Casa familiar, Mara y Taren. Encargo opcional con botadura y estado persistente.
- Ajustes de escala, límites visibles, calles ampliadas, oleaje y ambiente de hogar.

## 0.4.0 · Puerto Gaviota

- Inicio en solitario a nivel 1 con inventario y equipo vacíos y cero monedas. Continuar conserva el grupo guardado.
- Muelle con tres vistas de los mercantes de Arthanys, seis habitantes, mercado, convocatoria y viaje de ida y vuelta.
- Actualización del diario, el atlas y las pruebas.

## 0.3.2 · Habitantes de Arthanys

- Doce personajes de exploración comparten proporciones y sombreado. Cinco vecinos humanos recorren las calles, se detienen cerca de Roghan y tienen diálogo propio.
- Los vecinos respetan las pausas y el ajuste de movimiento reducido. No cambian los guardados.

## 0.3.1 · Vida en Arthanys

- Taberna junto a la higuera con un guardia real lagarto y un viajero humano. Vivienda al oeste del castillo.
- Cinco interiores sin alfombras, con suelos de tablas y mobiliario propio. La tienda conserva el identificador de la lonja.

## 0.3.0 · Interiores de Arthanys

- Posada, lonja y archivo con servicios, notas, marcadores de entrada y regreso a la ciudad.
- Autoguardado al cruzar el umbral y validación de posiciones interiores.
- Prueba de recorrido y recuperación en los tres mapas.

## 0.2.1 · Base técnica

- Importar una partida desde la pantalla de título pide confirmación cuando hay un autoguardado, también si no se puede leer.
- «Nueva partida», «Continuar» y «Cargar guardado manual» también piden confirmación antes de poder reemplazar un autoguardado.
- Las confirmaciones ya se ven en pantallas de móvil (hasta 560 px de ancho).
- El validador rechaza objetos equipados en una ranura incorrecta y cantidades decimales de inventario o monedas.
- Pruebas de exportación e importación, guardados inválidos, colisiones, final de combate, subida de nivel y límites del inventario en tests/test_systems.py.
- tests/smoke.py admite la variable CHROMIUM_PATH y el Chromium de Playwright.
- Guía de trabajo CLAUDE.md, registro de decisiones en docs/decisions/ y propuestas en docs/lore_proposals.md (P-04 pendiente de verificación).

## 0.2.0 · Mercado de Arthanys

- Separación de código, recursos y estilos con generación reproducible del HTML.
- Compra y venta por unidad con confirmación de venta y guardado automático. Las piezas equipadas están excluidas. Poción, tónico, infusión y peto se revenden por 7, 10, 6 y 30 monedas. Maza, amuleto y brazal por 24, 20 y 18 monedas.
- Rocas con musgo y facetas, nueva entrada a la cueva, atalaya, verja, camino sur, mercader y guardia.
- Incluye los avances posteriores a la primera prueba visual de GitHub, entre ellos la marcha de Roghan, los dos compañeros, las misiones opcionales, los sonidos, los nuevos menús y la corrección de las barras de combate.
