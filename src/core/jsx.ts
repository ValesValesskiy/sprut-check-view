import type { Component, ElementProps } from '@/declare';

const SVG_TAGS = new Set([
  'svg',
  'path',
  'line',
  'circle',
  'rect',
  'g',
  'text',
  'polyline',
  'polygon',
  'defs',
  'marker',
]);

export function Fragment({
  children,
}: {
  children?: unknown[];
}): DocumentFragment {
  const frag = document.createDocumentFragment();
  appendChildren(frag, children);
  return frag;
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: ElementProps<HTMLElementTagNameMap[K]> | null,
  ...children: unknown[]
): HTMLElementTagNameMap[K];
export function h<K extends keyof SVGElementTagNameMap>(
  tag: K,
  props: ElementProps<SVGElementTagNameMap[K]> | null,
  ...children: unknown[]
): SVGElementTagNameMap[K];
export function h<P>(
  tag: Component<P>,
  props: P | null,
  ...children: unknown[]
): JSX.Element;
export function h(
  tag: string | Component<any>,
  props: Record<string, any> | null,
  ...children: unknown[]
): JSX.Element {
  if (typeof tag === 'function') {
    return tag({ ...(props || Object.create(null)), children });
  }

  const el = SVG_TAGS.has(tag)
    ? document.createElementNS('http://www.w3.org/2000/svg', tag)
    : document.createElement(tag);

  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (key === 'children' || value == null || value === false) continue;

      if (key === 'className' || key === 'class') {
        el.setAttribute('class', String(value));
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign((el as HTMLElement).style, value);
      } else if (key === 'ref') {
        if (typeof value === 'function') value(el);
        else if (Array.isArray(value)) value.push(el);
        else if (typeof value === 'object') value.value = el;
      } else if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (value === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(value));
      }
    }
  }

  appendChildren(el, children);
  return el;
}

function appendChildren(parent: Node, children: unknown): void {
  if (children == null || typeof children === 'boolean') return;

  if (Array.isArray(children)) {
    for (const child of children) appendChildren(parent, child);
    return;
  }

  if (children instanceof Node) {
    parent.appendChild(children);
  } else {
    parent.appendChild(document.createTextNode(String(children)));
  }
}
