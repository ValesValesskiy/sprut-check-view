export type Ref<T extends Element = Element> =
  ((el: T) => void) | T[] | { value: T | null };

type EventHandlers = {
  [K in keyof GlobalEventHandlersEventMap as `on${Capitalize<K>}`]?: (
    ev: GlobalEventHandlersEventMap[K]
  ) => void;
};

export type ElementProps<T extends Element> = {
  [
    K in keyof T as K extends 'style' | 'children' | keyof EventHandlers
      ? never
      : T[K] extends (...args: any[]) => any
        ? never
        : K
  ]?: T[K];
} & EventHandlers & {
    class?: string;
    className?: string;
    style?: string | Partial<CSSStyleDeclaration>;
    ref?: Ref<T>;
    children?: unknown;
    [attr: `data-${string}` | `aria-${string}`]: unknown;
  };

export type Component<P = Record<string, any>> = (
  props: P & { children?: unknown }
) => JSX.Element;

declare global {
  namespace JSX {
    type Element = HTMLElement | SVGElement;

    interface ElementAttributesProperty {
      props: {};
    }
    interface ElementChildrenAttribute {
      children: {};
    }

    type IntrinsicElements = {
      [K in keyof HTMLElementTagNameMap]: ElementProps<
        HTMLElementTagNameMap[K]
      >;
    } & {
      [K in keyof SVGElementTagNameMap]:
        ElementProps<SVGElementTagNameMap[K]> | any;
    };
  }
}
