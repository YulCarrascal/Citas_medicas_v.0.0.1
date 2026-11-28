/* =========================================================
   Aplicador de estilos StyleX en el navegador.

   Las paginas conservan sus clases semanticas (boton, tarjeta,
   mensaje-exito, ...). Este script consulta el objeto global `StyleX`
   generado por `pnpm build:styles`, calcula las clases atomicas que
   corresponden a cada elemento y las agrega sin borrar las originales.
   Un MutationObserver mantiene los estilos alineados cuando el JS de
   las paginas cambia clases o inserta contenido dinamico.
   ========================================================= */

(function () {
  'use strict';

  if (!window.StyleX) {
    console.warn('[StyleX] No se encontro el bundle de estilos.');
    return;
  }

  const { props, estilos, reglas, tema } = window.StyleX;

  function aCamel(texto) {
    return texto.replace(/-([a-z0-9])/g, (_, letra) => letra.toUpperCase());
  }

  if (tema) {
    const clasesTema = (props(tema).className || '').split(/\s+/).filter(Boolean);
    if (clasesTema.length) {
      document.documentElement.classList.add(...clasesTema);
    }
  }

  function aplicar(elemento) {
    if (!(elemento instanceof HTMLElement)) return;

    const actual = elemento.className || '';
    if (actual === elemento.dataset.sxUltimo) return;

    const anteriores = (elemento.dataset.sxClases || '').split(/\s+/).filter(Boolean);
    if (anteriores.length) {
      elemento.classList.remove(...anteriores);
    }

    const semanticas = String(actual).split(/\s+/).filter(Boolean);
    const candidatos = [];

    for (const clase of semanticas) {
      const estilo = estilos[clase] || estilos[aCamel(clase)];
      if (estilo) candidatos.push(estilo);
    }

    for (const [selector, estilo] of reglas) {
      try {
        if (elemento.matches(selector)) candidatos.push(estilo);
      } catch (error) {
        // Selectores no soportados por el navegador se ignoran.
      }
    }

    let agregadas = candidatos.length
      ? (props(...candidatos).className || '').split(/\s+/).filter(Boolean)
      : [];
    agregadas = Array.from(new Set(agregadas));

    if (agregadas.length) {
      elemento.classList.add(...agregadas);
    }

    elemento.dataset.sxClases = agregadas.join(' ');
    elemento.dataset.sxUltimo = elemento.className;
  }

  function aplicarArbol(raiz) {
    aplicar(raiz);
    raiz.querySelectorAll('*').forEach(aplicar);
  }

  aplicarArbol(document.documentElement);

  const observador = new MutationObserver((mutaciones) => {
    for (const mutacion of mutaciones) {
      if (mutacion.type === 'attributes') {
        aplicar(mutacion.target);
      } else {
        mutacion.addedNodes.forEach((nodo) => {
          if (nodo.nodeType === Node.ELEMENT_NODE) {
            aplicarArbol(nodo);
          }
        });
      }
    }
  });

  observador.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
})();
