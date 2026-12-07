# Teclado y tiempo sin excepciones

En AAA, el teclado funciona **siempre** y el tiempo **nunca** es un obstáculo: sin límites, sin interrupciones forzadas y sin perder datos al caducar la sesión.

## Criterios (nivel AAA)
- **2.1.3 Teclado (sin excepciones)**: **toda** la funcionalidad se puede usar con teclado, sin la excepción que A (2.1.1) permitía para acciones que dependen del recorrido del movimiento (como dibujar a mano alzada).
- **2.2.3 Sin límite de tiempo**: el tiempo **no es parte esencial** de la actividad, salvo multimedia sincronizada o eventos en tiempo real (una subasta en vivo, por ejemplo).
- **2.2.4 Interrupciones**: las interrupciones (avisos, actualizaciones automáticas, notificaciones) se pueden **posponer o desactivar**, salvo emergencias.
- **2.2.5 Reautenticación**: si la sesión caduca, el usuario puede **volver a iniciar sesión y seguir** donde estaba **sin perder datos**.
- **2.2.6 Tiempos de espera**: se **avisa** de cuánto tiempo de inactividad provoca pérdida de datos, salvo que los datos se conserven **más de 20 horas**.

## Cómo aplicarlo
- Herramientas de dibujo o firma: alternativa con teclado (por ejemplo, escribir el nombre).
- Exámenes y formularios sin cuenta atrás, o con opción de desactivarla.
- Ajuste de notificaciones: «No molestar», posponer actualizaciones.
- Guarda borradores en `localStorage` o en el servidor mientras el usuario escribe.
- Al inicio de un proceso largo: «Si no haces nada durante 30 minutos, se perderán los datos».

```js
// Guarda el borrador mientras se escribe
formulario.addEventListener("input", () => {
  localStorage.setItem("borrador", JSON.stringify(datosDelFormulario()));
});
```

## Errores comunes
- Lienzos de firma que solo funcionan con ratón o dedo.
- Ventanas emergentes de chat o encuestas que interrumpen sin poder desactivarlas.
- Volver a iniciar sesión y encontrar el formulario vacío.
