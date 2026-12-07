import { TestReportItem } from 'sprut-check';

import { DEV_MOCK_REPORTS } from './devMockData';

// @ts-ignore — плейсхолдер для внешней вставки плагинов при генерации отчёта
//const RAW_PAYLOAD: unknown = '@content';

export function getReportData(): TestReportItem[] {
  //@ts-ignore
  const raw: unknown = window.RAW_DATA;

  // @ts-ignore
  if (!!raw.charCodeAt) {
    return import.meta.env.DEV ? DEV_MOCK_REPORTS : [];
  }

  return Array.isArray(raw) ? raw : [];
}
