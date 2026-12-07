import type { TestReportItem } from 'sprut-check';

export interface ViewerPlugin<TContext = unknown> {
  /** Уникальный системный ключ плагина (используется как ID таба) */
  name: string;
  /** Отображаемое название вкладки */
  title: string;
  /** Вызывается один раз при первом обращении к плагину; результат сохраняется и передаётся в render */
  init?: () => TContext;
  /** Рендерит DOM-элемент для одного конкретного теста */
  render: (test: TestReportItem, context: TContext) => HTMLElement | SVGElement;
}

interface RegisteredPlugin {
  plugin: ViewerPlugin<any>;
  initialized: boolean;
  context: unknown;
}

let registry: Map<string, RegisteredPlugin> | null = null;

function getRegistry(): Map<string, RegisteredPlugin> {
  if (!registry) {
    registry = new Map();
  }
  return registry;
}

export function registerPlugin<T>(plugin: ViewerPlugin<T>): void {
  getRegistry().set(plugin.name, {
    plugin,
    initialized: false,
    context: undefined,
  });
}

export function getPlugins(): ViewerPlugin<any>[] {
  return Array.from(getRegistry().values()).map((entry) => entry.plugin);
}

export function renderWithPlugin(
  pluginName: string,
  test: TestReportItem
): HTMLElement | SVGElement {
  const entry = getRegistry().get(pluginName);
  if (!entry) {
    const errBox = document.createElement('div');
    errBox.textContent = `Плагин "${pluginName}" не найден`;
    return errBox;
  }

  if (!entry.initialized) {
    entry.context = entry.plugin.init ? entry.plugin.init() : undefined;
    entry.initialized = true;
  }

  return entry.plugin.render(test, entry.context);
}

// @ts-ignore — плейсхолдер для внешней вставки плагинов при генерации отчёта
const INJECTED_PLUGINS: unknown = '@plugins';

/** Подхватывает внешние плагины, вклеенные вместо '@plugins' */
export function initExternalPlugins(): void {
  const raw: unknown = INJECTED_PLUGINS;
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (
        item &&
        typeof item === 'object' &&
        'name' in item &&
        'render' in item
      ) {
        registerPlugin(item as ViewerPlugin);
      }
    }
  }
}
