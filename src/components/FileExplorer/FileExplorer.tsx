import type { TestReportItem } from 'sprut-check';

import { buildFileTree, type FileNode, type TreeNode } from '@core/fileTree';

import styles from './FileExplorer.module.scss';

interface FileExplorerProps {
  reports: TestReportItem[];
  onSelectTest?: (test: TestReportItem, file: FileNode) => void;
  onSelectFile?: (file: FileNode) => void;
}

export function FileExplorer({
  reports,
  onSelectTest,
  onSelectFile,
}: FileExplorerProps) {
  // Внутреннее состояние инкапсулировано прямо здесь
  let search = '';
  let onlyFailed = false;
  let selectedFilePath: string | null = reports[0]?.fileName ?? null;
  let selectedTestIndex: number | null = reports[0]?.testIndex ?? null;

  const expandedFolders = new Set<string>();
  const expandedFiles = new Set<string>();

  for (const r of reports) {
    const parts = (r.fileName || 'default').replace(/\\/g, '/').split('/');
    parts.pop();
    let acc = '';
    for (const p of parts) {
      acc = acc ? `${acc}/${p}` : p;
      expandedFolders.add(acc);
    }
    if (!r.result) expandedFiles.add(r.fileName);
  }
  if (reports[0]) expandedFiles.add(reports[0].fileName);

  // Ссылки на конкретные DOM-узлы для точечного обновления
  let treeContainer!: HTMLDivElement;
  let btnAll!: HTMLButtonElement;
  let btnFailed!: HTMLButtonElement;

  const renderTree = () => {
    const q = search.trim().toLowerCase();
    const filtered = reports.filter((t) => {
      if (onlyFailed && t.result) return false;
      if (!q) return true;
      return (
        t.testName.toLowerCase().includes(q) ||
        t.fileName.toLowerCase().includes(q)
      );
    });

    const tree = buildFileTree(filtered);

    if (tree.length === 0) {
      treeContainer.replaceChildren(
        <div
          style={{
            padding: '16px',
            fontSize: '12px',
            color: 'var(--text-muted-on-1)',
          }}
        >
          Файлы не найдены
        </div>
      );
      return;
    }

    treeContainer.replaceChildren(...tree.map((node) => renderNode(node, 0)));
  };

  const renderNode = (node: TreeNode, depth: number): JSX.Element => {
    const indentPx = 12 + depth * 14;
    const q = search.trim();

    if (node.type === 'folder') {
      const isExpanded = expandedFolders.has(node.fullPath) || Boolean(q);

      return (
        <div>
          <div
            className={styles.folderRow}
            style={{ paddingLeft: `${indentPx}px` }}
            onClick={() => {
              if (expandedFolders.has(node.fullPath))
                expandedFolders.delete(node.fullPath);
              else expandedFolders.add(node.fullPath);
              renderTree();
            }}
          >
            <div className={styles.folderLeft}>
              <span
                className={`${styles.chevron} ${
                  isExpanded ? styles.expanded : ''
                }`}
              >
                ▶
              </span>
              <span>📁 {node.name}</span>
            </div>
            <div className={styles.badges}>
              {node.failedCount > 0 && (
                <span className={styles.badgeFail}>{node.failedCount}✕</span>
              )}
              {node.passedCount > 0 && (
                <span className={styles.badgePass}>{node.passedCount}✓</span>
              )}
            </div>
          </div>

          {isExpanded &&
            node.children.map((child) => renderNode(child, depth + 1))}
        </div>
      );
    }

    const isFileExpanded = expandedFiles.has(node.fullPath) || Boolean(q);
    const isFileSelected = selectedFilePath === node.fullPath;

    return (
      <div className={styles.fileBlock}>
        <div
          className={`${styles.fileRow} ${
            isFileSelected ? styles.selectedFile : ''
          } ${node.failedCount > 0 ? styles.hasError : ''}`}
          style={{ paddingLeft: `${indentPx}px` }}
          onClick={() => {
            if (expandedFiles.has(node.fullPath))
              expandedFiles.delete(node.fullPath);
            else expandedFiles.add(node.fullPath);
            selectedFilePath = node.fullPath;
            renderTree();
            onSelectFile?.(node);
          }}
        >
          <div className={styles.folderLeft}>
            <span
              className={`${styles.chevron} ${
                isFileExpanded ? styles.expanded : ''
              }`}
            >
              ▶
            </span>
            <span>📄 {node.name}</span>
          </div>
          <div className={styles.badges}>
            {node.failedCount > 0 && (
              <span className={styles.badgeFail}>{node.failedCount}</span>
            )}
            <span className={styles.badgePass}>{node.passedCount}</span>
          </div>
        </div>

        {isFileExpanded && (
          <div className={styles.testList}>
            {node.tests.map((test) => {
              const isTestSelected = selectedTestIndex === test.testIndex;
              const dur = Math.max(
                0,
                (test.finishTime ?? test.startTime) - test.startTime
              );

              return (
                <div
                  className={`${styles.testItem} ${
                    !test.result ? styles.failedTest : ''
                  } ${isTestSelected ? styles.selectedTest : ''}`}
                  style={{ paddingLeft: `${indentPx + 18}px` }}
                  onClick={(e) => {
                    e.stopPropagation();
                    selectedFilePath = node.fullPath;
                    selectedTestIndex = test.testIndex;
                    renderTree();
                    onSelectTest?.(test, node);
                  }}
                >
                  <span className={styles.testName}>
                    {test.result ? '✓' : '✕'} #{test.testIndex} {test.testName}
                  </span>
                  <span className={styles.testDuration}>{dur}ms</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const failedCount = reports.filter((r) => !r.result).length;

  const root = (
    <aside className={styles.explorer}>
      <div className={styles.controls}>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Поиск файла или теста..."
          onInput={(e) => {
            search = (e.target as HTMLInputElement).value;
            renderTree(); // Перерисовывает ТОЛЬКО список, инпут не трогает — фокус не слетает!
          }}
        />
        <div className={styles.filterRow}>
          <button
            ref={(el) => (btnAll = el)}
            className={`${styles.filterBtn} ${styles.active}`}
            onClick={() => {
              onlyFailed = false;
              btnAll.classList.add(styles.active);
              btnFailed.classList.remove(styles.active);
              renderTree();
            }}
          >
            Все ({reports.length})
          </button>
          <button
            ref={(el) => (btnFailed = el)}
            className={styles.filterBtn}
            onClick={() => {
              onlyFailed = true;
              btnFailed.classList.add(styles.active);
              btnAll.classList.remove(styles.active);
              renderTree();
            }}
          >
            Ошибки ({failedCount})
          </button>
        </div>
      </div>

      <div ref={(el) => (treeContainer = el)} className={styles.treeList} />
    </aside>
  );

  renderTree();
  return root;
}
