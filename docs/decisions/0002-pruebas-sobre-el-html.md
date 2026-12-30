# 0002 · Pruebas sobre el HTML generado

**Contexto.** El código comparte un módulo y no exporta funciones. Una refactorización queda fuera de alcance.

**Decisión.** `tests/test_systems.py` carga `Kaladhon-visual.html` y añade, solo en la copia de prueba, una línea que expone funciones en `window.__t`. Usa `unittest` y Playwright, sin dependencias nuevas.

**Consecuencias.** Si cambia el nombre abreviado de una función, hay que actualizar esa línea. Conviene ejecutar `python build.py` antes de probar.
