// Keep the replacement font inside the original phrase's typographic bounds.
const sizes = new WeakMap<object, { requested: number; applied: number }>();
let measureContext: CanvasRenderingContext2D | null = null;

export function fitReplacementFont(text: { text: string; style: { fontFamily: string; fontSize: string | number; fontStyle: string } }): void {
  if (!text.style.fontFamily.includes('Baloo Cyrillic')) return;
  if (!document.fonts.check("700 24px 'Balsamiq Layout Reference'") ||
      !document.fonts.check("400 24px 'Baloo Cyrillic'")) return;
  if (!measureContext) measureContext = document.createElement('canvas').getContext('2d');
  if (!measureContext) return;
  const previous = sizes.get(text);
  const currentSize = parseFloat(String(text.style.fontSize));
  const requested = previous && previous.applied === currentSize
    ? previous.requested : currentSize;
  const lines = String(text.text).split('\n');
  const measure = (family: string): { width: number; height: number } => {
    const weight = family === 'Balsamiq Layout Reference' ? '700' : '400';
    measureContext!.font = `${weight} ${requested}px '${family}'`;
    const width = Math.max(0, ...lines.map(line => measureContext!.measureText(line).width));
    const height = Math.max(0, ...lines.map(line => {
      const metrics = measureContext!.measureText(line || 'MgДру');
      return metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    }));
    return { width, height };
  };
  const old = measure('Balsamiq Layout Reference');
  const replacement = measure('Baloo Cyrillic');
  const ratio = Math.min(
    replacement.width ? old.width / replacement.width : 1,
    replacement.height ? old.height / replacement.height : 1,
  );
  const applied = Math.max(1, Math.floor(requested * ratio * 100) / 100);
  text.style.fontSize = applied;
  sizes.set(text, { requested, applied });
}
