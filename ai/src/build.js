const fs = require('fs');
const babel = require('@babel/core');
const SRC = './index.src.html';
const OUT = './index.html';
const src = fs.readFileSync(SRC, 'utf8');
const runtime = fs.readFileSync('./node_modules/regenerator-runtime/runtime.js', 'utf8');
let blocks = 0;
let out = src.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => {
  blocks++;
  const r = babel.transformSync(code, {
    presets: [['@babel/preset-env', { targets: { chrome: '49', android: '5' }, modules: false, useBuiltIns: false }]],
    sourceType: 'script', compact: false, comments: true, babelrc: false, configFile: false
  });
  return '<script>\n' + r.code + '\n</script>';
});
out = out.replace('<body>', '<body>\n<script>\n' + runtime + '\n</script>', 1);
fs.writeFileSync(OUT, out);
console.log('blocks transformed', blocks, 'out bytes', Buffer.byteLength(out));
