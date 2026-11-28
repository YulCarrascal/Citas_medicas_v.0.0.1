/**
 * Compila los estilos de la interfaz con StyleX (Meta).
 *
 * Uso:  pnpm build:styles
 *
 * 1. @babel/core + @stylexjs/babel-plugin compilan `estilos.stylex.js`,
 *    generan las clases atomicas y devuelven las reglas CSS.
 * 2. Se escribe `public/assets/css/stylex.css`.
 * 3. esbuild empaqueta `props()` de @stylexjs/stylex junto con los estilos
 *    compilados en `public/assets/js/stylex.js` (global `StyleX`).
 *
 * Los archivos generados se versionan para que `pnpm start` funcione sin
 * necesidad de compilar en produccion.
 */

const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');
const stylexPlugin = require('@stylexjs/babel-plugin');
const esbuild = require('esbuild');

const RAIZ = path.join(__dirname, '..');
const ARCHIVO_FUENTE = path.join(RAIZ, 'src', 'frontend', 'estilos.stylex.js');
const ARCHIVO_TEMP = path.join(RAIZ, 'src', 'frontend', '.estilos.compilado.js');
const SALIDA_CSS = path.join(RAIZ, 'public', 'assets', 'css', 'stylex.css');
const SALIDA_JS = path.join(RAIZ, 'public', 'assets', 'js', 'stylex.js');

const OPCIONES_STYLEX = {
  dev: false,
  test: false,
  runtimeInjection: false,
  // Las reglas se aplican en el orden en que se combinan con props():
  // primero el estilo base y despues las variantes (por ejemplo,
  // `.franja.seleccionada` o los botones del hero).
  styleResolution: 'application-order',
  unstable_moduleResolution: { type: 'haste' },
};

function compilar() {
  console.log('Compilando estilos StyleX ...');

  const resultado = babel.transformFileSync(ARCHIVO_FUENTE, {
    plugins: [stylexPlugin.withOptions(OPCIONES_STYLEX)],
    configFile: false,
    babelrc: false,
    filename: ARCHIVO_FUENTE,
  });

  const reglas = resultado.metadata.stylex || [];
  const css = stylexPlugin.processStylexRules(reglas);

  fs.mkdirSync(path.dirname(SALIDA_CSS), { recursive: true });
  fs.mkdirSync(path.dirname(SALIDA_JS), { recursive: true });
  fs.writeFileSync(
    SALIDA_CSS,
    `/* Generado con StyleX (Meta) desde src/frontend/estilos.stylex.js. No editar a mano. */\n${css}\n`,
    'utf8'
  );

  const codigo = [
    "import { props } from '@stylexjs/stylex';",
    resultado.code,
    'export { props };',
    '',
  ].join('\n');
  fs.writeFileSync(ARCHIVO_TEMP, codigo, 'utf8');

  esbuild.buildSync({
    entryPoints: [ARCHIVO_TEMP],
    outfile: SALIDA_JS,
    bundle: true,
    minify: true,
    format: 'iife',
    globalName: 'StyleX',
    platform: 'browser',
    target: ['es2019'],
    legalComments: 'none',
  });

  fs.unlinkSync(ARCHIVO_TEMP);

  console.log(
    `Listo: ${reglas.length} reglas StyleX -> ` +
      `${path.relative(RAIZ, SALIDA_CSS)} y ${path.relative(RAIZ, SALIDA_JS)}`
  );
}

compilar();
