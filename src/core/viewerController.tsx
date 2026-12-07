import type { TestReportItem } from 'sprut-check';

import layoutStyles from '@components/Layout/Layout.module.scss';

import { getPlugins, renderWithPlugin } from './plugins';
import { getStageRef, getTabsBarRef } from './refs';

let currentTests: TestReportItem[] = [];
let currentTitle = '';
let activePluginName = '';

/** Устанавливает набор тестов (один или все тесты файла) и перерисовывает сцену */
export function showTestsInStage(tests: TestReportItem[], title = '') {
  currentTests = tests;
  currentTitle = title;

  const plugins = getPlugins();
  if (!activePluginName && plugins.length > 0) {
    activePluginName = plugins[0].name;
  }

  renderTabs();
  renderStage();
}

function renderTabs() {
  const tabsBar = getTabsBarRef().value;
  if (!tabsBar) return;

  const plugins = getPlugins();

  tabsBar.replaceChildren(
    ...plugins.map((plugin) => (
      <button
        className={`${layoutStyles.tabBtn} ${
          plugin.name === activePluginName ? layoutStyles.activeTab : ''
        }`}
        onClick={() => {
          activePluginName = plugin.name;
          renderTabs();
          renderStage();
        }}
      >
        {plugin.title}
      </button>
    ))
  );
}

function renderStage() {
  const stage = getStageRef().value;
  if (!stage) return;

  if (currentTests.length === 0) {
    stage.replaceChildren(
      <div style={{ color: 'var(--text-muted-on-1)' }}>
        Выберите файл или тест слева
      </div>
    );
    return;
  }

  // Прогоняем выбранные тесты (1 шт. или весь файл) в цикле через метод render плагина
  const renderedCards = currentTests.map((test) =>
    renderWithPlugin(activePluginName, test)
  );

  stage.replaceChildren(
    <div>
      {currentTitle && (
        <h2
          style={{
            fontSize: '16px',
            marginBottom: '16px',
            color: 'var(--text-primary-on-1)',
          }}
        >
          {currentTitle} ({currentTests.length})
        </h2>
      )}
      {renderedCards}
    </div>
  );
}
