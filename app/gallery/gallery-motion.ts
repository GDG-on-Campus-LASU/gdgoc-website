export function tileMotion(dx: number, dy: number) {
  const ring = Math.max(Math.abs(dx), Math.abs(dy));
  const scale = ring < .5 ? 1.65 : ring < 1.5 ? 1.37 : ring < 2.5 ? 1.1 : 1;
  const distance = Math.hypot(dx, dy);
  const push = scale === 1 ? 0 : Math.min(25, distance * (scale === 1.1 ? 6 : 22));
  return { scale, x: distance ? dx / distance * push : 0, y: distance ? dy / distance * push : 0, opacity: scale === 1 ? .45 : 1 };
}

export function rulerIndex(fraction: number, count: number) {
  return Math.round(Math.max(0, Math.min(1, fraction)) * (count - 1));
}

export function tickScale(distance: number) {
  return 1 + (28 / 12) * Math.max(0, Math.cos(Math.min(Math.abs(distance), 9) * Math.PI / 18)) ** 2;
}

export function nextZoom(zoom: 0 | 1 | 2) {
  return zoom === 1 ? 2 : 1;
}
