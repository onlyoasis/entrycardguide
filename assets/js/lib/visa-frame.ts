type Point = { x: number; y: number };

/** 裁切框与两个标记点都使用旋转后的原图坐标，保留小数供 Canvas 绘制。 */
export function framePortrait(
  image: { w: number; h: number },
  crown: Point,
  chin: Point,
  { ratio, min, max }: { ratio: number; min?: number; max?: number },
) {
  if (![image.w, image.h, ratio].every(n => Number.isFinite(n) && n > 0)) return null;
  const inside = ({ x, y }: Point) => x >= 0 && x <= image.w && y >= 0 && y <= image.h;
  if (!inside(crown) || !inside(chin) || chin.y <= crown.y) return null;

  const hasRange = min != null && max != null;
  if (hasRange && !(min > 0 && min <= max && max <= 100)) return null;
  // 没有官方区间时，60% 只用于构图，不用于判定合格。
  const target = hasRange ? (min + max) / 2 : 60;
  const head = chin.y - crown.y;
  const minH = Math.max(head, Math.abs(chin.x - crown.x) / ratio);
  const maxH = Math.min(image.h, image.w / ratio);
  if (minH > maxH) return null;

  const targetH = head * 100 / target;
  const h = Math.min(maxH, Math.max(minH, targetH));
  const w = Math.min(image.w, h * ratio);
  const x = Math.max(0, Math.min(image.w - w, (crown.x + chin.x - w) / 2));
  const margin = Math.min(h * 0.15, (h - head) / 2);
  const y = Math.max(0, Math.min(image.h - h, crown.y - margin));
  const headPercent = h === targetH ? target : head * 100 / h;
  const meetsRange = hasRange ? headPercent >= min && headPercent <= max : null;
  return { x, y, w, h, headPercent, meetsRange };
}
