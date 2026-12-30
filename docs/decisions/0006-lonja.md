# Puerto Gaviota · La lonja

El identificador room_almacen es nuevo. Se mantiene el esquema 1. Los tres hitos salt_taken, salt_weighed y salt_paid se añaden a flags. Las partidas sin esas marcas empiezan con el encargo disponible. Al entregar la cuenta se actualizan las monedas y la marca de cobro antes del autoguardado.

El comercio de la lonja reutiliza las operaciones de compra y venta de Arthanys con un surtido local. Los artículos comprados son los mismos objetos y respetan el mismo límite de mochila. El encargo de higos sigue reservado al mercader de la capital.

La conversación inicial solo se ejecuta en newRun, con cierre explícito al omitir. La carga no cambia la misión principal ni el grupo.
