# Foco visible y no oculto

Quien navega con teclado necesita **ver dónde está** en cada momento. El foco es su «cursor».

## Criterios (nivel AA)
- **2.4.7 Foco visible**: cualquier elemento que recibe el foco con teclado muestra un **indicador visible**.
- **2.4.11 Foco no oculto (mínimo)** *(nuevo en 2.2)*: cuando un elemento recibe el foco, **no queda totalmente tapado** por contenido del propio autor (cabeceras fijas, banners de cookies, chats flotantes). Taparlo en parte sí se permite en AA; en AAA (2.4.12) no puede taparse nada.

## Cómo aplicarlo
- **Nunca** `outline: none` sin poner un estilo de foco alternativo.
- Usa `:focus-visible` para mostrar el foco al usar teclado sin molestar al hacer clic.
- Indicador con buen contraste (3:1, ver 1.4.11) y grosor suficiente (2 px o más).
- Cabeceras *sticky*: añade `scroll-padding-top` para que el elemento enfocado no quede debajo.
- Banners de cookies y chats: que no tapen el contenido o que se puedan cerrar.

```css
:focus-visible {
  outline: 3px solid #1a5fb4;
  outline-offset: 2px;
}

/* Cabecera fija de 64 px */
html { scroll-padding-top: 5rem; }
```

## Errores comunes
- Resets de CSS que quitan el `outline` a todo.
- Indicador de foco de color parecido al fondo.
- Banner de cookies fijo abajo que tapa los enlaces del pie al tabular.
- Menús desplegables que se quedan abiertos encima del siguiente elemento enfocado.
