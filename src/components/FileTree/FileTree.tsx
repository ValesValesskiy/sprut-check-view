import type { TestReportItem } from 'sprut-check';

import { buildFileTree, type TreeNode } from '@core/fileTree';
import { getElementRef, getStageRef } from '@core/refs';

import { showTestsInStage } from '@/core/viewerController';

import styles from './FileTree.module.scss';

interface FileTreeProps {
  reports: TestReportItem[];
}

export function FileTree({ reports }: FileTreeProps) {
  const treeRef = getElementRef<HTMLDivElement>();
  const stageRef = getStageRef();

  const collapsed = new Set<string>();
  let activeTestIndex: number | null = reports[0]?.testIndex ?? null;

  const tree = buildFileTree(reports);

  const renderNodes = (nodes: TreeNode[], depth = 0): JSX.Element[] => {
    const pad = `${12 + depth * 14}px`;

    return nodes.map((node) => {
      if (node.type === 'folder') {
        const isClosed = collapsed.has(node.fullPath);
        return (
          <div>
            <div
              className={styles.folder}
              style={{ paddingLeft: pad }}
              onClick={() => {
                if (isClosed) collapsed.delete(node.fullPath);
                else collapsed.add(node.fullPath);
                update();
              }}
            >
              <span>{isClosed ? '▶' : '▼'}</span>
              <span>📁 {node.name}</span>
            </div>
            {!isClosed && renderNodes(node.children, depth + 1)}
          </div>
        );
      }

      const isClosed = collapsed.has(node.fullPath);
      return (
        <div>
          <div
            className={`${styles.file} ${
              node.failedCount > 0 ? styles.hasError : ''
            }`}
            style={{ paddingLeft: pad }}
            onClick={() => {
              if (isClosed) collapsed.delete(node.fullPath);
              else collapsed.add(node.fullPath);
              update();

              stageRef.value?.replaceChildren(
                <div>
                  <h3>📄 {node.fullPath}</h3>
                  <p>Тестов в файле: {node.tests.length}</p>
                </div>
              );

              showTestsInStage(node.tests, `📄 ${node.fullPath}`);
            }}
          >
            <span>
              {isClosed ? '▶' : '▼'} 📄 {node.name}
            </span>
            <span>
              {node.passedCount}/{node.tests.length}
            </span>
          </div>

          {!isClosed &&
            node.tests.map((test) => (
              <div
                className={`${styles.test} ${
                  !test.result ? styles.failed : ''
                } ${activeTestIndex === test.testIndex ? styles.active : ''}`}
                style={{ paddingLeft: `${12 + (depth + 1) * 14}px` }}
                onClick={() => {
                  activeTestIndex = test.testIndex;
                  update();

                  stageRef.value?.replaceChildren(
                    <div>
                      <h3>
                        #{test.testIndex} {test.testName}
                      </h3>
                      <pre>{JSON.stringify(test, null, 2)}</pre>
                    </div>
                  );

                  showTestsInStage([test], `🧪 ${node.fullPath}`);
                }}
              >
                {test.result ? '✓' : '✕'} #{test.testIndex} {test.testName}
              </div>
            ))}
        </div>
      );
    });
  };

  const update = () => {
    treeRef.value?.replaceChildren(...renderNodes(tree));
  };

  const root = <div ref={treeRef} className={styles.tree} />;
  update();

  return root;
}
