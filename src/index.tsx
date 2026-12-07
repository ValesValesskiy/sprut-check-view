import { getReportData } from '@core/data';
import '@core/defaultPlugins';
import { initExternalPlugins } from '@core/plugins';
import '@core/plugins/TimelinePlugin/TimelinePlugin';
import '@core/plugins/TimelinePlugin/TimelinePlugin';

import { mountApp } from './App';
import { showTestsInStage } from './core/viewerController';
import './styles/vars.scss';

// @ts-ignore
window.RAW_DATA = getReportData();

initExternalPlugins();
mountApp(document.body);

showTestsInStage(getReportData(), 'Все тесты');
