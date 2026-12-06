# Robusto

> El contenido debe poder interpretarse de forma fiable por distintos agentes, incluidas las tecnologías de asistencia.

## Pautas

- **Compatible**: HTML bien formado y componentes con nombre, rol y estado accesibles.
- **Mensajes de estado**: anunciar cambios sin mover el foco (`role="status"`, `aria-live`).

## Ejemplos prácticos

- Preferir HTML semántico; usar ARIA solo cuando no exista un elemento nativo.
- Componentes personalizados con `role`, `aria-expanded`, `aria-label`, etc.
- Probar con un lector de pantalla (NVDA, VoiceOver).
