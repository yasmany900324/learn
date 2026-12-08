# Ayuda y prevención de errores

En AAA el sitio **acompaña** al usuario: ayuda contextual, **prevención total** de errores y un inicio de sesión **sin pruebas cognitivas**.

## Criterios (nivel AAA)
- **3.2.5 Cambio a petición**: los cambios de contexto (abrir una ventana, cambiar de página) **solo ocurren cuando el usuario lo pide**, o hay una opción para desactivarlos.
- **3.3.5 Ayuda**: hay **ayuda contextual** disponible (instrucciones junto al campo, un enlace de ayuda, ejemplos).
- **3.3.6 Prevención de errores (todos)**: **todo** envío de información del usuario es **reversible, revisable o confirmable** (en AA, 3.3.4 se limitaba a casos legales, financieros o de datos).
- **3.3.9 Autenticación accesible (mejorado)** *(nuevo en 2.2)*: ningún paso del inicio de sesión exige una **prueba de función cognitiva**, **sin excepción** para reconocer objetos o contenido propio (en AA, 3.3.8 sí las permitía).

## Cómo aplicarlo
- Un campo de ayuda o un ejemplo junto a cada dato complicado: «Formato: 600 123 456».
- Evita abrir ventanas nuevas o enviar formularios al cambiar un desplegable; usa un botón «Aplicar».
- Paso de revisión antes de enviar cualquier formulario.
- Alternativas al inicio de sesión: enlace mágico por correo, passkeys, biometría o gestor de contraseñas.
- Permite pegar y autocompletar siempre.

```html
<label for="tel">Teléfono</label>
<input id="tel" type="tel" autocomplete="tel"
       aria-describedby="ayuda-tel">
<p id="ayuda-tel">Ejemplo: 600 123 456</p>
```

## Errores comunes
- Cambios de página al seleccionar una opción de un `<select>`.
- Formularios sin ninguna ayuda.
- Captchas con imágenes o texto distorsionado en el inicio de sesión.
