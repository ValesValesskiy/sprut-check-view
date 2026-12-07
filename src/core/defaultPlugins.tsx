import type { TestReportItem } from 'sprut-check';

import { registerPlugin } from '@core/plugins';

// Базовый плагин 1: Карточка обзора теста
registerPlugin({
  name: 'overview',
  title: 'Обзор и проверки',
  render(test: TestReportItem) {
    const duration = Math.max(
      0,
      (test.finishTime ?? test.startTime) - test.startTime
    );

    return (
      <div
        style={{
          padding: '16px',
          marginBottom: '16px',
          background: 'var(--surface-2)',
          border: `1px solid ${test.result ? 'var(--border-on-2)' : 'var(--danger-border-on-2)'}`,
          borderRadius: '8px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <strong
            style={{
              color: test.result ? 'var(--success-fg)' : 'var(--danger-fg)',
            }}
          >
            {test.result ? '✓' : '✕'} #{test.testIndex} {test.testName}
          </strong>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '12px',
              color: 'var(--text-secondary-on-2)',
            }}
          >
            {duration}ms
          </span>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted-on-2)' }}>
          Проверок value: {test.testingValues?.length ?? 0} | Событий event:{' '}
          {test.events?.length ?? 0}
        </div>
      </div>
    );
  },
});

// Базовый плагин 2: Сырой JSON
registerPlugin({
  name: 'raw-json',
  title: 'Сырой JSON',
  render(test: TestReportItem) {
    return (
      <div
        style={{
          padding: '16px',
          marginBottom: '16px',
          background: 'var(--surface-2)',
          border: '1px solid var(--border-on-2)',
          borderRadius: '8px',
        }}
      >
        <div
          style={{ marginBottom: '8px', fontWeight: '600', fontSize: '13px' }}
        >
          #{test.testIndex} {test.testName}
        </div>
        <pre
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            overflowX: 'auto',
          }}
        >
          {JSON.stringify(test, null, 2)}
        </pre>
      </div>
    );
  },
});
