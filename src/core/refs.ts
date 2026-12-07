export interface ElementRef<T extends Element = HTMLElement> {
  value: T | null;
}

// Фабрика одиночного рефа (если нужен локальный внутри компонента)
export function getElementRef<T extends Element = HTMLElement>(
  initial: T | null = null
): ElementRef<T> {
  return { value: initial };
}

// Синглтон-контейнеры для общих слотов приложения
const topbarRef: ElementRef<HTMLElement> = { value: null };
const sidebarRef: ElementRef<HTMLElement> = { value: null };
const stageRef: ElementRef<HTMLElement> = { value: null };

export function getTopbarRef() {
  return topbarRef;
}

export function getSidebarRef() {
  return sidebarRef;
}

export function getStageRef() {
  return stageRef;
}

const tabsBarRef: ElementRef<HTMLElement> = { value: null };
export function getTabsBarRef() {
  return tabsBarRef;
}
