import { getReportData } from '@core/data';
import { getSidebarRef, getStageRef, getTopbarRef } from '@core/refs';

import { FileTree } from '@components/FileTree/FileTree';
import { Layout } from '@components/Layout/Layout';

import './styles/global.scss';

export function mountApp(root: HTMLElement) {
  const reports = getReportData();

  // 1. Рендерим каркас — рефы сразу заполняются
  root.replaceChildren(<Layout />);

  // 2. Наполняем слоты через геттеры рефов
  getTopbarRef().value?.replaceChildren(
    <strong>Sprut Check ({reports.length})</strong>
  );

  getSidebarRef().value?.replaceChildren(<FileTree reports={reports} />);

  if (reports[0]) {
    getStageRef().value?.replaceChildren(
      <div>
        <h3>
          #{reports[0].testIndex} {reports[0].testName}
        </h3>
        <pre>{JSON.stringify(reports[0], null, 2)}</pre>
      </div>
    );
  }
}
