import type { TestReportItem } from 'sprut-check';

export interface FileNode {
  type: 'file';
  name: string;
  fullPath: string;
  tests: TestReportItem[];
  passedCount: number;
  failedCount: number;
  totalDuration: number;
}

export interface FolderNode {
  type: 'folder';
  name: string;
  fullPath: string;
  children: TreeNode[];
  passedCount: number;
  failedCount: number;
}

export type TreeNode = FolderNode | FileNode;

export function buildFileTree(reports: TestReportItem[]): TreeNode[] {
  const root: FolderNode = {
    type: 'folder',
    name: '',
    fullPath: '',
    children: [],
    passedCount: 0,
    failedCount: 0,
  };

  for (const test of reports) {
    // Нормализуем слэши под Windows/Unix
    const normalized = (test.fileName || 'default').replace(/\\/g, '/');
    const parts = normalized.split('/').filter(Boolean);
    const fileName = parts.pop() || 'default';

    let currentFolder = root;
    let currentPath = '';

    // Создаём/находим цепочку директорий
    for (const dirName of parts) {
      currentPath = currentPath ? `${currentPath}/${dirName}` : dirName;
      let nextFolder = currentFolder.children.find(
        (c): c is FolderNode => c.type === 'folder' && c.name === dirName
      );

      if (!nextFolder) {
        nextFolder = {
          type: 'folder',
          name: dirName,
          fullPath: currentPath,
          children: [],
          passedCount: 0,
          failedCount: 0,
        };
        currentFolder.children.push(nextFolder);
      }

      if (test.result) nextFolder.passedCount++;
      else nextFolder.failedCount++;

      currentFolder = nextFolder;
    }

    // Создаём/находим узел файла
    const fileFullPath = currentPath ? `${currentPath}/${fileName}` : fileName;
    let fileNode = currentFolder.children.find(
      (c): c is FileNode => c.type === 'file' && c.name === fileName
    );

    if (!fileNode) {
      fileNode = {
        type: 'file',
        name: fileName,
        fullPath: fileFullPath,
        tests: [],
        passedCount: 0,
        failedCount: 0,
        totalDuration: 0,
      };
      currentFolder.children.push(fileNode);
    }

    const dur = Math.max(
      0,
      (test.finishTime ?? test.startTime) - test.startTime
    );
    fileNode.tests.push(test);
    fileNode.totalDuration += dur;
    if (test.result) fileNode.passedCount++;
    else fileNode.failedCount++;
  }

  // Сортируем: сначала папки по алфавиту, потом файлы по алфавиту
  const sortTree = (nodes: TreeNode[]) => {
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    for (const n of nodes) {
      if (n.type === 'folder') sortTree(n.children);
      else n.tests.sort((a, b) => a.testIndex - b.testIndex);
    }
  };

  sortTree(root.children);
  return root.children;
}
