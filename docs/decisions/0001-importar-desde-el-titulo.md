# 0001 · Protección del autoguardado desde la pantalla de título

**Contexto.** Importar desde el título iniciaba la partida sin preguntar. El siguiente autoguardado reemplazaba el anterior.

**Decisión.** Se pide confirmación si existe un autoguardado, legible o no. Sin autoguardado se importa directamente. El archivo se valida antes de preguntar.

La misma regla vale para «Nueva partida», y para «Continuar» y «Cargar guardado manual» cuando cargan el guardado manual habiendo un autoguardado.

**Consecuencias.** El formato de guardado no cambia (esquema 1) y el guardado manual no se toca. La validación es más estricta: una partida editada con un objeto en otra ranura o con decimales se rechaza.
