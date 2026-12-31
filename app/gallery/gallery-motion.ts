export const ease = "cubic-bezier(.16, 1, .3, 1)";

/** Where a large print starts, or ends, so that it exactly covers its cropped thumbnail. */
export function croppedFlight(source: DOMRect, target: DOMRect): Keyframe {
  const scale = Math.max(source.width / target.width, source.height / target.height);
  const x = (target.width - source.width / scale) / 2;
  const y = (target.height - source.height / scale) / 2;
  return {
    transform: `translate(${source.left - target.left - x * scale}px, ${source.top - target.top - y * scale}px) scale(${scale})`,
    clipPath: `inset(${y}px ${x}px)`,
  };
}

export const fullPrint = { transform: "none", clipPath: "inset(0px)" };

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
