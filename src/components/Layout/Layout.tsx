import {
  getSidebarRef,
  getStageRef,
  getTabsBarRef,
  getTopbarRef,
} from '@core/refs';

import styles from './Layout.module.scss';

export function Layout() {
  return (
    <div className={styles.layout}>
      <header ref={getTopbarRef()} className={styles.topbar} />
      <div className={styles.workspace}>
        <aside ref={getSidebarRef()} className={styles.sidebarSlot} />
        <div className={styles.mainColumn}>
          <nav ref={getTabsBarRef()} className={styles.tabsBar} />
          <main ref={getStageRef()} className={styles.stageSlot} />
        </div>
      </div>
    </div>
  );
}
