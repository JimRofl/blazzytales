import { fitReplacementFont } from '../src/fontLayout';
import { getTranslations } from '../src/i18n';

async function run(): Promise<void> {
  await Promise.all([
    document.fonts.load("400 24px 'Baloo Cyrillic'", 'Play Играть'),
    document.fonts.load("700 24px 'Balsamiq Layout Reference'", 'Play Играть'),
  ]);
  const context = document.createElement('canvas').getContext('2d')!;
  const phrases = new Set<string>(['Перезапустить уровень', 'Продолжить', 'Настройки', 'Истории', 'Персонаж', 'Играть', 'Restart level']);
  for (const lang of ['en', 'ru'] as const) {
    for (const value of Object.values(getTranslations(lang))) {
      if (typeof value === 'string') phrases.add(value);
    }
  }
  const failures: string[] = [];
  let count = 0;
  for (const phrase of phrases) {
    for (const size of [16, 24, 40]) {
      const text = { text: phrase, style: { fontFamily: 'Baloo Cyrillic', fontStyle: '400', fontSize: size } };
      const measure = (family: string, weight: number, px: number) => {
        context.font = `${weight} ${px}px '${family}'`;
        const metrics = phrase.split('\n').map(line => context.measureText(line));
        return {
          width: Math.max(...metrics.map(m => m.width)),
          height: Math.max(...metrics.map(m => m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)),
        };
      };
      const before = measure('Balsamiq Layout Reference', 700, size);
      fitReplacementFont(text);
      const after = measure('Baloo Cyrillic', 400, text.style.fontSize);
      if (after.width > before.width + 1 || after.height > before.height + 2) failures.push(phrase);
      const fitted = text.style.fontSize;
      fitReplacementFont(text);
      if (text.style.fontSize !== fitted) failures.push(`Unstable: ${phrase}`);
      count++;
    }
  }
  document.getElementById('result')!.textContent = JSON.stringify({ status: failures.length ? 'FAIL' : 'PASS', count, failures });
}
void run().catch(error => { document.getElementById('result')!.textContent = `FAIL: ${error}`; });
