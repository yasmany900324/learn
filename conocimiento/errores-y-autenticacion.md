# Errores y autenticación

En AA no basta con **señalar** el error (nivel A): hay que **ayudar a corregirlo**, **prevenir** errores graves y no convertir el inicio de sesión en un examen de memoria.

## Criterios (nivel AA)
- **3.3.3 Sugerencias ante errores**: si se detecta un error y se sabe cómo corregirlo, se **sugiere la corrección** (salvo que comprometa la seguridad).
- **3.3.4 Prevención de errores (legales, financieros, datos)**: en acciones con consecuencias legales o económicas, o que borran o modifican datos del usuario, el envío es al menos una de estas:
  - **Reversible** (se puede deshacer).
  - **Revisado**: se comprueban los datos y se deja corregirlos.
  - **Confirmado**: hay un paso para revisar y confirmar antes de enviar.
- **3.3.8 Autenticación accesible (mínimo)** *(nuevo en 2.2)*: ningún paso del inicio de sesión exige una **prueba de función cognitiva** (recordar una contraseña, transcribir caracteres, resolver un cálculo o un puzle) salvo que haya:
  - Un **método alternativo** sin esa prueba.
  - Un **mecanismo de ayuda**: permitir **pegar** y el **autocompletado** del gestor de contraseñas.
  - Reconocer **objetos** o **contenido propio** del usuario (por ejemplo, fotos que subió). *En AAA (3.3.9) esta excepción ya no vale.*

## Cómo aplicarlo
- Errores con sugerencia: «El correo debe incluir @. ¿Quisiste decir ana@correo.com?».
- Página de resumen antes de pagar o enviar una solicitud oficial.
- Casilla «He revisado los datos» o botón «Deshacer» tras borrar.
- **Nunca** bloquees pegar en campos de contraseña o código.
- Ofrece *passkeys*, enlace mágico por correo o inicio de sesión con proveedores (OAuth).

```html
<label for="clave">Contraseña</label>
<input id="clave" type="password" autocomplete="current-password">
<!-- Sin onpaste="return false" -->
```

## Errores comunes
- Mensajes genéricos: «Formulario no válido».
- Bloquear pegar en contraseñas o códigos de verificación.
- CAPTCHA de texto distorsionado sin alternativa.
- Compras que se confirman con un solo clic sin resumen ni opción de cancelar.
