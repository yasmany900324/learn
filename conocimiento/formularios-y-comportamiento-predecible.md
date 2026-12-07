# Formularios y comportamiento predecible

La página debe **comportarse como se espera** y los formularios deben **explicar qué piden** y **ayudar a corregir** los errores.

## Criterios (nivel A)
- **3.1.1 Idioma de la página**: el idioma principal se indica con `lang` en `<html>`, para que el lector de pantalla pronuncie bien.
- **3.2.1 Al recibir el foco**: enfocar un elemento **no provoca un cambio de contexto** (abrir ventanas, enviar, saltar a otra página).
- **3.2.2 Al introducir datos**: cambiar el valor de un control **no cambia el contexto automáticamente**, salvo que se avise antes.
- **3.2.6 Ayuda consistente** *(nuevo en 2.2)*: si hay mecanismos de ayuda (contacto, chat, preguntas frecuentes) en varias páginas, aparecen **en el mismo orden relativo**.
- **3.3.1 Identificación de errores**: si se detecta un error automáticamente, se **señala el campo** y se **describe el error con texto**.
- **3.3.2 Etiquetas o instrucciones**: los campos que piden datos tienen etiquetas o instrucciones.
- **3.3.7 Entrada redundante** *(nuevo en 2.2)*: lo que el usuario ya escribió en el mismo proceso se **rellena solo** o se puede **seleccionar**, sin volver a teclearlo (salvo que sea esencial, por seguridad o ya no sea válido).

## Cómo aplicarlo
- `<html lang="es">` en cada página.
- Un `<select>` no debe navegar al cambiar de opción: añade un botón «Ir».
- Mensajes de error junto al campo, asociados con `aria-describedby`, y `aria-invalid="true"`.
- Indica formatos y campos obligatorios en la etiqueta, no solo en el *placeholder*.
- Casilla «La dirección de facturación es la misma que la de envío».

```html
<label for="tel">Teléfono (9 dígitos)</label>
<input id="tel" type="tel" aria-invalid="true" aria-describedby="tel-error">
<p id="tel-error">Error: escribe 9 dígitos, sin espacios.</p>
```

## Errores comunes
- *Placeholder* como única etiqueta (desaparece al escribir).
- Errores mostrados solo con un borde rojo.
- Formularios que se envían solos al salir del último campo.
- Pedir el mismo correo en varios pasos de un proceso de compra.
