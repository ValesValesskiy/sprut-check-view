import type { ResolvedEvent, TestReportItem } from 'sprut-check';

import { registerPlugin } from '@core/plugins';
import { getElementRef } from '@core/refs';

import styles from './TimelinePlugin.module.scss';

interface Lane {
  idx: number;
  label: string;
}

interface TimelineNode {
  id: string;
  laneIdx: number;
  offsetMs: number;
  label: string;
  color: string;
  kind: string;
  title: string;
  payload: unknown;
}

interface TimelineSpan {
  laneIdx: number;
  startMs: number;
  endMs: number;
  color: string;
}

interface TimelineEdge {
  from: TimelineNode;
  to: TimelineNode;
  color: string;
  dashed: boolean;
}

function buildGraphModel(test: TestReportItem) {
  const baseTime = test.startTime || 0;
  const endTime = Math.max(baseTime + 1, test.finishTime || baseTime + 1);
  const duration = endTime - baseTime;

  const lanes: Lane[] = [];
  const nodes: TimelineNode[] = [];
  const spans: TimelineSpan[] = [];
  const edges: TimelineEdge[] = [];

  const addLane = (label: string) => {
    const idx = lanes.length;
    lanes.push({ idx, label });
    return idx;
  };

  const addNode = (node: TimelineNode) => {
    nodes.push(node);
    return node;
  };
  const testLane = addLane(`🧪 Тест: ${test.testName}`);
  const startNode = addNode({
    id: 'test-start',
    laneIdx: testLane,
    offsetMs: 0,
    label: 'start',
    color: 'var(--primary)',
    kind: 'Старт теста',
    title: test.testName,
    payload: { fileName: test.fileName, startTime: test.startTime },
  });

  (test.testingValues || []).forEach((tv, idx) => {
    const checks = (tv.results || []).filter(
      (r: any) => r.operation !== 'execTestProcess'
    );
    const last = checks[checks.length - 1] || (tv.results || [])[0];
    const ok = checks.every((c: any) => c.ignore || c.result);

    const vNode = addNode({
      id: `val-${idx}`,
      laneIdx: testLane,
      offsetMs: Math.max(0, (last?.finishTime || test.startTime) - baseTime),
      label: `val:${tv.name}`,
      color: ok ? 'var(--success-solid)' : 'var(--danger-solid)',
      kind: 'Проверка value()',
      title: tv.name,
      payload: tv,
    });
    edges.push({
      from: startNode,
      to: vNode,
      color: 'var(--primary)',
      dashed: true,
    });
  });

  (test.results || []).forEach((r, idx) => {
    if (
      r.operation === 'allEventsCheckpoint' ||
      r.operation === 'firstEventCheckpoint'
    ) {
      const cpNode = addNode({
        id: `cp-${idx}`,
        laneIdx: testLane,
        offsetMs: Math.max(0, (r.finishTime || r.startTime) - baseTime),
        label:
          r.operation === 'allEventsCheckpoint' ? 'allEvents' : 'firstEvent',
        color: 'var(--warning-solid)',
        kind: 'Контрольная точка',
        title: r.description || r.operation,
        payload: r,
      });
      edges.push({
        from: startNode,
        to: cpNode,
        color: 'var(--warning-solid)',
        dashed: true,
      });
    }
  });
  const walkEvent = (
    ev: ResolvedEvent,
    parentNode: TimelineNode,
    depth = 0
  ) => {
    const evLane = addLane(`${'  '.repeat(depth)}⚡ ${ev.name}`);
    const evStartMs = Math.max(0, (ev.startTime || baseTime) - baseTime);
    const evRawEnd = ev.happendTime || ev.errorTime || ev.startTime || baseTime;
    const evEndMs = Math.max(evStartMs, evRawEnd - baseTime);

    const evOk =
      !ev.error &&
      !ev.isTimeout &&
      (ev.results || []).every((r) => r.result !== false);

    const spanColor = evOk ? 'var(--primary)' : 'var(--danger-solid)';

    spans.push({
      laneIdx: evLane,
      startMs: evStartMs,
      endMs: evEndMs,
      color: spanColor,
    });

    const evStartNode = addNode({
      id: `ev-start-${nodes.length}`,
      laneIdx: evLane,
      offsetMs: evStartMs,
      label: `${ev.name}:start`,
      color: 'var(--primary)',
      kind: 'Старт события',
      title: ev.description || ev.name,
      payload: ev,
    });

    edges.push({
      from: parentNode,
      to: evStartNode,
      color: 'var(--accent)',
      dashed: true,
    });

    const evEndNode = addNode({
      id: `ev-end-${nodes.length}`,
      laneIdx: evLane,
      offsetMs: evEndMs,
      label: ev.isTimeout
        ? 'TIMEOUT'
        : `${ev.name} (+${evEndMs - evStartMs}ms)`,
      color: evOk ? 'var(--success-solid)' : 'var(--danger-solid)',
      kind: ev.isTimeout ? 'Таймаут события' : 'Событие завершено',
      title: `${ev.name} (длительность: ${evEndMs - evStartMs}ms)`,
      payload: ev,
    });

    edges.push({
      from: evStartNode,
      to: evEndNode,
      color: spanColor,
      dashed: false,
    });

    (ev.handlers || []).forEach((h, hIdx) => {
      const hLane = addLane(
        `${'  '.repeat(depth + 1)}↳ when(${ev.name}) #${hIdx + 1}`
      );
      const hMs = Math.max(
        evEndMs,
        (h.finishTime || h.startTime || evRawEnd) - baseTime
      );

      const hNode = addNode({
        id: `when-${nodes.length}-${hIdx}`,
        laneIdx: hLane,
        offsetMs: hMs,
        label: `when #${hIdx + 1}`,
        color: h.result ? 'var(--accent)' : 'var(--danger-solid)',
        kind: 'Обработчик when()',
        title: `when('${ev.name}') #${hIdx + 1}`,
        payload: h,
      });

      edges.push({
        from: evEndNode,
        to: hNode,
        color: 'var(--accent)',
        dashed: false,
      });
    });

    (ev.chainEvents || []).forEach((ce) => walkEvent(ce, evEndNode, depth + 1));
  };

  (test.events || []).forEach((ev) => walkEvent(ev, startNode, 0));

  const finishNode = addNode({
    id: 'test-end',
    laneIdx: testLane,
    offsetMs: duration,
    label: test.result ? `PASS (${duration}ms)` : `FAIL (${duration}ms)`,
    color: test.result ? 'var(--success-solid)' : 'var(--danger-solid)',
    kind: 'Завершение теста',
    title: test.testName,
    payload: test.error || { result: test.result, durationMs: duration },
  });

  spans.push({
    laneIdx: testLane,
    startMs: 0,
    endMs: duration,
    color: test.result ? 'var(--success-solid)' : 'var(--danger-solid)',
  });

  edges.push({
    from: startNode,
    to: finishNode,
    color: test.result ? 'var(--success-solid)' : 'var(--danger-solid)',
    dashed: false,
  });

  return { duration, lanes, nodes, spans, edges };
}
registerPlugin({
  name: 'timeline',
  title: 'Граф хронологии',
  render(test: TestReportItem) {
    const model = buildGraphModel(test);
    const detailsRef = getElementRef<HTMLDivElement>();
    const nodeRefs = new Map<string, HTMLElement>();

    const LABEL_W = 220;
    const RIGHT_PAD = 90;
    const RULER_H = 28;
    const LANE_H = 44;

    const trackW = Math.max(680, Math.min(2000, model.duration * 4));
    const totalW = LABEL_W + trackW + RIGHT_PAD;
    const totalH = RULER_H + model.lanes.length * LANE_H;

    const toX = (ms: number) =>
      LABEL_W + 16 + (ms / model.duration) * (trackW - 32);
    const toY = (laneIdx: number) => RULER_H + laneIdx * LANE_H + LANE_H / 2;

    const selectNode = (node: TimelineNode) => {
      nodeRefs.forEach((el, id) => {
        el.classList.toggle(styles.selectedNode, id === node.id);
      });

      detailsRef.value?.replaceChildren(
        <div>
          <div className={styles.detailsHeader}>
            <span>
              {node.kind}: {node.title} (+{node.offsetMs}ms)
            </span>
          </div>
          <pre className={styles.detailsPre}>
            {JSON.stringify(node.payload, null, 2)}
          </pre>
        </div>
      );
    };

    const ticks = Array.from({ length: 9 }, (_, i) => {
      const ms = Math.round((model.duration / 8) * i);
      return (
        <div
          className={styles.tick}
          style={{ left: `${toX(ms)}px`, height: `${totalH}px` }}
        >
          +{ms}ms
        </div>
      );
    });

    const svgLines = model.edges.map((edge) => {
      const x1 = toX(edge.from.offsetMs);
      const y1 = toY(edge.from.laneIdx);
      const x2 = toX(edge.to.offsetMs);
      const y2 = toY(edge.to.laneIdx);

      if (y1 === y2) {
        return (
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={edge.color}
            stroke-width="2"
            stroke-dasharray={edge.dashed ? '4 4' : undefined}
          />
        );
      }

      const midX = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
      return (
        <path
          d={d}
          fill="none"
          stroke={edge.color}
          stroke-width="1.8"
          stroke-dasharray={edge.dashed ? '4 4' : undefined}
        />
      );
    });
    const card = (
      <article
        className={`${styles.card} ${!test.result ? styles.failedCard : ''}`}
      >
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <span
              className={`${styles.statusBadge} ${test.result ? styles.pass : styles.fail}`}
            >
              {test.result ? 'PASS' : 'FAIL'}
            </span>
            <span>
              #{test.testIndex} {test.testName}
            </span>
          </div>

          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <i
                className={styles.dot}
                style={{ background: 'var(--primary)' }}
              />{' '}
              Старт / Событие
            </span>
            <span className={styles.legendItem}>
              <i
                className={styles.dot}
                style={{ background: 'var(--success-solid)' }}
              />{' '}
              Успех
            </span>
            <span className={styles.legendItem}>
              <i
                className={styles.dot}
                style={{ background: 'var(--danger-solid)' }}
              />{' '}
              Ошибка / Таймаут
            </span>
            <span className={styles.legendItem}>
              <i
                className={styles.dot}
                style={{ background: 'var(--accent)' }}
              />{' '}
              Обработчик when
            </span>
            <span className={styles.legendItem}>
              <i
                className={styles.dot}
                style={{ background: 'var(--warning-solid)' }}
              />{' '}
              Точка all/first
            </span>
          </div>
        </header>

        <div className={styles.scrollArea}>
          <div
            className={styles.canvas}
            style={{ width: `${totalW}px`, height: `${totalH}px` }}
          >
            <div className={styles.ruler}>
              <div className={styles.rulerCorner}>Процесс / Дорожка</div>
              {ticks}
            </div>

            {model.lanes.map((lane) => (
              <div className={styles.lane}>
                <div className={styles.laneLabel} title={lane.label}>
                  {lane.label}
                </div>
              </div>
            ))}

            {model.spans.map((span) => {
              const x1 = toX(span.startMs);
              const x2 = toX(span.endMs);
              return (
                <div
                  className={styles.spanBar}
                  style={{
                    left: `${x1}px`,
                    top: `${toY(span.laneIdx) - 3}px`,
                    width: `${Math.max(4, x2 - x1)}px`,
                    background: span.color,
                  }}
                />
              );
            })}

            <svg
              width={totalW}
              height={totalH}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                pointerEvents: 'none',
                zIndex: 3,
              }}
            >
              {svgLines}
            </svg>

            {model.nodes.map((node) => (
              <div
                ref={(el: HTMLElement) => nodeRefs.set(node.id, el)}
                className={styles.node}
                style={{
                  left: `${toX(node.offsetMs)}px`,
                  top: `${toY(node.laneIdx)}px`,
                  background: node.color,
                }}
                title={`${node.kind}: ${node.title} (+${node.offsetMs}ms)`}
                onClick={() => selectNode(node)}
              >
                <span className={styles.nodeLabel}>{node.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div ref={detailsRef} className={styles.detailsPanel}>
          Кликните по любой точке на графике, чтобы посмотреть данные, тайминги
          и стек ошибки.
        </div>
      </article>
    );

    return card;
  },
});
