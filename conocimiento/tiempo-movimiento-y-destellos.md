# Tiempo, movimiento y destellos

Hay personas que necesitan **más tiempo** para leer o actuar, a las que el **movimiento** distrae y a las que los **destellos** pueden provocar crisis epilépticas.

## Criterios (nivel A)
- **2.2.1 Tiempo ajustable**: si hay un límite de tiempo, el usuario puede **desactivarlo**, **ajustarlo** (al menos 10 veces más) o **ampliarlo** (se avisa antes y basta una acción simple, al menos 10 veces). Excepciones: eventos en tiempo real, cuando el límite es esencial o si supera las 20 horas.
- **2.2.2 Pausar, detener, ocultar**: el contenido que se mueve, parpadea o se desplaza solo durante **más de 5 segundos** (junto a otro contenido) se puede pausar, detener u ocultar. Lo mismo para el contenido que se actualiza automáticamente.
- **2.3.1 Umbral de tres destellos o menos**: nada destella **más de 3 veces por segundo**, salvo que los destellos estén por debajo de los umbrales de destello general y de destello rojo.

## Cómo aplicarlo
- Avisa antes de que caduque una sesión y ofrece «Necesito más tiempo».
- Carruseles y tickers: botón de pausa visible y sin avance automático si es posible.
- Vídeos de fondo y GIF animados: controles para pararlos.
- Revisa vídeos y animaciones con la herramienta **PEAT** si tienen destellos.

```html
<div class="carrusel" aria-roledescription="carrusel">
  <button type="button" aria-pressed="false">Pausar</button>
  <!-- diapositivas -->
</div>
```

## Errores comunes
- Formularios que se cierran por inactividad sin aviso.
- Carruseles automáticos sin botón de pausa.
- Banners publicitarios que parpadean sin parar.
