import { h } from './jsx';

export function jsx(tag: any, props: Record<string, any> | null) {
  const { children, ...rest } = props || {};
  if (typeof tag === 'function') return tag(props || {});
  // создание DOM-ноды из tag, rest и children

  const childArray = Array.isArray(children)
    ? children
    : children !== undefined
      ? [children]
      : [];

  return h(tag, rest, ...childArray);
}
export const jsxs = jsx;
export const jsxDEV = jsx;
