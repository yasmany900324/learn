# WAI-ARIA

> Accessible Rich Internet Applications: el estándar del W3C (de su iniciativa WAI) que añade información de accesibilidad a los componentes.

- Usa atributos para indicar a las tecnologías de asistencia el **rol** (`role="dialog"`), el **nombre** (`aria-label`) y el **estado** (`aria-expanded`, `aria-checked`) de un elemento.
- Sirve para componentes que HTML no trae de serie: pestañas, menús desplegables, diálogos, regiones que se actualizan (`aria-live`).
- ARIA solo cambia lo que se anuncia, no el comportamiento: el teclado y el foco hay que programarlos aparte.
- Primera regla de ARIA: si existe un elemento HTML nativo que ya hace lo que necesitas, úsalo en lugar de ARIA.
