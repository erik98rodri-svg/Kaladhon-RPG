# Kaladhon · Guía de trabajo

## Antes de cambiar el juego

- Parte de la última main de erik98rodri-svg/Kaladhon-RPG. Lee README.md, CHANGELOG.md, las pruebas y los archivos afectados. Resume objetivo, alcance y riesgos. No reinicies la preproducción ni generes un artefacto independiente.
- Trabaja en una rama nueva por tarea. Abre una pull request para revisión. No escribas directamente en main, no fuerces cambios ni fusiones. Si faltan permisos, indica qué operación falló.
- El repositorio es público. Mantén fuera documentos privados, partidas personales, credenciales y material sin autorización de publicación.

## Canon y diseño

- Las decisiones expresas del creador y sus fuentes prevalecen. Consulta el GDD y Localizaciones en el Project antes de redactar narrativa. Si faltan fuentes, limita el trabajo a tareas técnicas o prototipos autorizados y solicita lo imprescindible.
- Distingue canon confirmado, propuestas y datos desconocidos. Conserva grafías y registra contradicciones. No deduzcas lore de imágenes, nombres de archivo o mecánicas de la demo. Solicita aprobación antes de modificar canon, arquitectura central o alcance.
- Registra fuentes y propuestas en docs/source_register.md y docs/lore_proposals.md cuando corresponda. Si falta el texto de una propuesta, indica que su origen está pendiente. Documenta decisiones técnicas relevantes en docs/decisions/. No publiques textos privados.
- Mantén la exploración cenital, combate por turnos con hasta cuatro aliados, pixel art aprobado y opciones de accesibilidad. Conserva el aspecto y la marcha de Roghan.

## Código y partidas

- Phaser 3.90, JavaScript y Python. Edita src/, assets/, tests/ y tools/ según la tarea. Los scripts comparten un módulo en el orden de src/index.html. Usa nombres descriptivos y comprueba colisiones. Evita refactorizaciones generales y dependencias nuevas sin justificar.
- Genera Kaladhon-visual.html con python build.py. Comprueba python build.py --check. Incluye el resultado actualizado en la misma rama. No edites directamente el HTML generado.
- Conserva los identificadores persistentes, IndexedDB, guardado manual y automático y exportación e importación JSON. Valida antes de sustituir el estado. Pide confirmación al reemplazar progreso desde una importación. Si cambia el esquema, incorpora una migración probada desde versiones anteriores.
- Para mapas nuevos revisa src/maps.js, src/storage.js, entradas, salidas, puntos de aparición, colisiones y carga desde partidas viejas y nuevas.

## Entrega

Actualiza CHANGELOG.md cuando cambie el juego. Ejecuta las pruebas aplicables de tests/ y añade casos para las funciones nuevas. Comprueba el flujo en navegador cuando sea posible. Indica resultados reales, pruebas pendientes, limitaciones, archivos afectados y enlace de la pull request. Espera revisión antes de integrar.
