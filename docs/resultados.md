# Resultados contra la matriz

27 de diciembre de 2026, minuto 75 del reto. La [matriz](matriz-de-pruebas.md) la escribió Codex solo con el enunciado.

| Casos | Cómo se comprobó | Resultado |
|---|---|---|
| CAT-02, 04–07 · PAG-01, 03, 04 · EXP-02, 03 · CAR-02–05 · INV-01–05 · PER-03–05 · LNK-02–04 · SEG-01, 03 | Jest (`npm test`) | Pasan |
| CAT-03 · PAG-02 · CAR-01, 06 · INV-03 · LNK-01 · PER-06 · SEG-02 · EXP-04 (foto rota) | Chrome sobre producción | Pasan |
| REN-01 | 10 cargas sin caché, CPU ×4, 10 Mbps, 100 ms | p75: LCP 1.11 s, CLS 0, primera acción 0.87 s |
| REN-02 | Un recorrido completo a 375 px, CPU normal y frenada | 16.7 ms por cuadro (60 fps), 247 vistos, 37 filas montadas como máximo |
| REN-03 | 100 interacciones, CPU ×4 | p95 9.7 ms, máximo 21.9 ms |
| PER-01, 02 | Recarga de página, sin cerrar el navegador por completo | Pasan en ese alcance |
| EXP-01 · ACC-02, 03 | 320, 375 y 1280 px; Tab, Enter y Escape; áreas de 44 px | Pasan; faltan texto al 200 % y contraste medido |
| CAT-01 · ACC-01 | — | Sin probar: teléfono real y lector de pantalla |
| PAG-05 | — | No aplica: no hay carga incremental al desplazarse |

## Recorrido manual, fuera de la matriz

Toques reales en Chrome sobre producción. Pasan: compra completa, red caída antes y después de cargar, fallo de una sola página, almacenamiento bloqueado, carrito de 4,990 piezas, 25 toques seguidos en +, Atrás y Adelante, compartir con y sin menú del sistema, y anchos de 188 a 1280 px.

Defectos encontrados y corregidos:

- Sin red, abrir un producto dejaba la pantalla en blanco: las pantallas se descargaban por separado.
- «pcie», «14,900» y «western digital» no encontraban lo que la pantalla muestra.
- Un doble toque al quitar caía en «Deshacer» o «Agregar» y anulaba la acción.
- Con zoom del 200 % se recortaba el importe de la línea.

Límites: en horizontal, en un teléfono, solo cabe un producto completo; la búsqueda corrige marcas mal escritas, pero no modelos, a propósito.

## Defectos que encontró la matriz

- **CAR-05:** los centavos se mostraban con un solo dígito ($899.9).
- **INV-03:** el segundo toque de un doble toque caía en «Ver carrito» y sacaba de la pantalla.
- **INV-04:** una cantidad `NaN` no se rechazaba.
- **ACC-02 y ACC-03:** el buscador no mostraba foco y los filtros medían 40 px.
