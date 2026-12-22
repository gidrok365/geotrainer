type Kid = Node | string | null | false | undefined;
/** Minimal element builder. Strings always become text nodes, never markup. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, any> = {}, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (k === 'on') e.addEventListener('click', v); else if (k === 'class') e.className = v; else if (k in e && k !== 'style') (e as any)[k] = v; else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.filter((x): x is Node | string => !!x || x === '')); return e;
}
export const $ = (id: string) => document.getElementById(id)!;
export function fill(el: HTMLElement, ...kids: Kid[]) { el.replaceChildren(...kids.filter((x): x is Node | string => !!x)); }
/** A small canvas preview drawn in logical units, origin at the bottom centre. */
export function sketch(w: number, hgt: number, draw: (c: CanvasRenderingContext2D) => void, zoom = 1) {
  const c = h('canvas', { width: w * 3, height: hgt * 3, 'aria-hidden': 'true' }); c.style.width = `${w}px`; c.style.height = `${hgt}px`;
  const g = c.getContext('2d')!; g.scale(3, 3); g.translate(w / 2, hgt - 4); g.scale(zoom, zoom); draw(g); return c;
}
