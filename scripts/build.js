const fs = require('fs');
fs.copyFileSync('node_modules/phaser/dist/phaser.min.js', 'dist/phaser-4.2.1.min.js');
fs.copyFileSync('node_modules/phaser/LICENSE.md', 'dist/phaser-LICENSE.md');
const esbuild = require('esbuild');
const packageJson = require('../package.json');

const phaserGlobalPlugin = {
  name: 'phaser-global',
  setup(build) {
    build.onResolve({ filter: /^phaser$/ }, () => ({
      path: 'phaser-global',
      namespace: 'phaser-global',
    }));

    build.onLoad({ filter: /.*/, namespace: 'phaser-global' }, () => ({
      contents: 'module.exports = globalThis.Phaser;',
      loader: 'js',
    }));
  },
};

esbuild
  .build({
    entryPoints: ['src/main.ts'],
    outfile: 'dist/bundle.js',
    bundle: true,
    minify: true,
    format: 'iife',
    platform: 'browser',
    target: ['es2020'],
    define: {
      __BUILD_NUMBER__: JSON.stringify(String(packageJson.buildNumber)),
    },
    plugins: [phaserGlobalPlugin],
    logLevel: 'info',
  })
  .catch(() => process.exit(1));
