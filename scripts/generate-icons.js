// Rebuild derived assets without recompressing the supplied source image.
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'assets/icons/source.jpeg');
if (process.argv[2]) {
  fs.mkdirSync(path.dirname(source), { recursive: true });
  fs.copyFileSync(path.resolve(process.argv[2]), source);
}
function output(file) {
  const target = path.join(root, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  return target;
}
function convert(args, file) {
  cp.execFileSync('magick', args.concat(output(file)));
}
function json(file, data) {
  fs.writeFileSync(output(file), JSON.stringify(data, null, 2) + '\n');
}
function icon(size, file) {
  convert([source, '-auto-orient', '-strip', '-filter', 'Lanczos', '-resize', `${size}x${size}`, '-alpha', 'off'], file);
}
for (const size of [16, 32, 48, 96, 128, 144, 152, 180, 192, 256, 384, 512, 1024]) {
  icon(size, `assets/icons/icon-${size}.png`);
}
icon(180, 'apple-touch-icon.png');
convert([source, '-auto-orient', '-strip', '-define', 'icon:auto-resize=64,48,32,16'], 'favicon.ico');
// Keep the complete supplied artwork inside the maskable icon safe circle.
for (const size of [192, 512]) {
  const insetSize = Math.floor(size * 0.56);
  convert([source, '-auto-orient', '-strip', '-resize', `${insetSize}x${insetSize}`, '-background', '#073c3a', '-gravity', 'center', '-extent', `${size}x${size}`, '-alpha', 'off'], `assets/icons/maskable-${size}.png`);
}
const ios = [];
function iosIcon(idiom, points, scales) {
  for (const scale of scales) {
    const size = Math.round(points * scale);
    const filename = `icon-${size}.png`;
    icon(size, `native-icons/ios/AppIcon.appiconset/${filename}`);
    ios.push({ idiom, size: `${points}x${points}`, scale: `${scale}x`, filename });
  }
}
for (const points of [20, 29, 40, 60]) iosIcon('iphone', points, [2, 3]);
for (const points of [20, 29, 40, 76]) iosIcon('ipad', points, [1, 2]);
iosIcon('ipad', 83.5, [2]);
iosIcon('ios-marketing', 1024, [1]);
json('native-icons/ios/AppIcon.appiconset/Contents.json', { images: ios, info: { version: 1, author: 'xcode' } });
for (const [density, factor] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  const size = Math.round(48 * factor);
  const layer = Math.round(108 * factor);
  const inset = Math.floor(44 * factor);
  icon(size, `native-icons/android/res/mipmap-${density}/ic_launcher.png`);
  convert([source, '-auto-orient', '-strip', '-resize', `${inset}x${inset}`, '-background', 'none', '-gravity', 'center', '-extent', `${layer}x${layer}`], `native-icons/android/res/mipmap-${density}/ic_launcher_foreground.png`);
}
const adaptiveXml = '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n  <background android:drawable="@color/ic_launcher_background" />\n  <foreground android:drawable="@mipmap/ic_launcher_foreground" />\n</adaptive-icon>\n';
fs.writeFileSync(output('native-icons/android/res/mipmap-anydpi-v26/ic_launcher.xml'), adaptiveXml);
fs.writeFileSync(output('native-icons/android/res/values/icon_colors.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#073c3a</color>\n</resources>\n');
console.log('Generated web, iOS asset catalog, and Android launcher icons.');
