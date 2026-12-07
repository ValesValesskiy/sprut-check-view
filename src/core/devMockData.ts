import type { TestReportItem } from 'sprut-check';

const t0 = Date.now() - 5000;

export const DEV_MOCK_REPORTS: TestReportItem[] = [
  // =========================================================================
  // 1. Успешный модульный тест (математика и проверка типов)
  // =========================================================================
  {
    testIndex: 0,
    fileName: 'src/core/math/calculator.test.ts',
    testName: 'Арифметика и валидация типов',
    startTime: t0,
    finishTime: t0 + 14,
    result: true,
    results: [
      {
        startTime: t0,
        finishTime: t0 + 1,
        operation: 'testInit',
        result: true,
      },
    ],
    testingValues: [
      {
        name: 'Сложение и округление',
        value: { sum: 42, precision: 2 },
        results: [
          {
            operation: 'initValue',
            startTime: t0 + 1,
            finishTime: t0 + 2,
            result: true,
          },
          {
            operation: 'execValueTest',
            toolName: 'mustBeTypeof',
            description: 'Соответствует схеме результата',
            shortDescription:
              'Тип соответствует ( { sum: "number", precision: "number" } )',
            fullDescription:
              'Значение: {"sum":42,"precision":2} | Ожидаемые типы: ( { sum: "number", precision: "number" } )',
            startTime: t0 + 2,
            finishTime: t0 + 3,
            result: true,
            toolResult: { result: true, value: { sum: 42, precision: 2 } },
          },
          {
            operation: 'execValueTest',
            toolName: 'mustBeEquals',
            description: 'Точное совпадение',
            shortDescription:
              '{"sum":42,"precision":2} == {"sum":42,"precision":2}',
            fullDescription:
              'Получено: {"sum":42,"precision":2} | Ожидалось: {"sum":42,"precision":2}',
            startTime: t0 + 3,
            finishTime: t0 + 4,
            result: true,
            toolResult: {
              result: true,
              value: { sum: 42, precision: 2 },
              compareValue: { sum: 42, precision: 2 },
            },
          },
        ],
      },
    ],
    events: [],
  },
  // =========================================================================
  // 2. Тест с перехватом ожидаемой ошибки (mustBeCatched)
  // =========================================================================
  {
    testIndex: 1,
    fileName: 'src/core/math/calculator.test.ts',
    testName: 'Деление на ноль выбрасывает RangeError',
    startTime: t0 + 15,
    finishTime: t0 + 22,
    result: true,
    results: [
      {
        startTime: t0 + 15,
        finishTime: t0 + 16,
        operation: 'testInit',
        result: true,
      },
    ],
    testingValues: [
      {
        name: 'Вызов divide(10, 0)',
        value: undefined,
        results: [
          {
            operation: 'initValue',
            startTime: t0 + 16,
            finishTime: t0 + 17,
            result: false,
            ignore: true,
            error: {
              name: 'RangeError',
              message: 'Division by zero is not allowed',
            },
          },
          {
            operation: 'execValueTest',
            toolName: 'mustBeCatched',
            description: 'Пойман ожидаемый RangeError',
            shortDescription: 'Поймана ошибка: RangeError',
            fullDescription: 'RangeError: Division by zero is not allowed',
            startTime: t0 + 17,
            finishTime: t0 + 18,
            result: true,
            toolResult: {
              result: true,
              error: {
                name: 'RangeError',
                message: 'Division by zero is not allowed',
              },
            },
          },
        ],
      },
    ],
    events: [],
  },

  // =========================================================================
  // 3. Проваленный тест парсера (расхождение массивов и пересекающихся полей)
  // =========================================================================
  {
    testIndex: 2,
    fileName: 'src/core/parser/tokenizer.test.ts',
    testName: 'Разбор JSX-атрибутов и директив',
    startTime: t0 + 25,
    finishTime: t0 + 48,
    result: false,
    results: [
      {
        startTime: t0 + 25,
        finishTime: t0 + 26,
        operation: 'testInit',
        result: true,
      },
    ],
    testingValues: [
      {
        name: 'Список распознанных токенов',
        value: ['tag:div', 'attr:class', 'event:onclick'],
        results: [
          {
            operation: 'initValue',
            startTime: t0 + 26,
            finishTime: t0 + 28,
            result: true,
          },
          {
            operation: 'execValueTest',
            toolName: 'mustBeFasterThan',
            description: 'Парсинг быстрее 10мс',
            shortDescription: '2ms / лимит 10ms',
            fullDescription: 'Выполнено за 2ms (лимит: 10ms)',
            startTime: t0 + 28,
            finishTime: t0 + 29,
            result: true,
            toolResult: { result: true, elapsedTime: 2, recommendedTime: 10 },
          },
          {
            operation: 'execValueTest',
            toolName: 'mustBeEquals',
            description: 'Ожидался camelCase для событий',
            shortDescription:
              '["tag:div","attr:class","event:onclick"] != ["tag:div","attr:class","event:onClick"]',
            fullDescription:
              'Получено: ["tag:div","attr:class","event:onclick"] | Ожидалось: ["tag:div","attr:class","event:onClick"]',
            startTime: t0 + 29,
            finishTime: t0 + 31,
            result: false,
            toolResult: {
              result: false,
              value: ['tag:div', 'attr:class', 'event:onclick'],
              compareValue: ['tag:div', 'attr:class', 'event:onClick'],
            },
          },
        ],
      },
    ],
    events: [],
  },
  // =========================================================================
  // 4. Асинхронная цепочка событий (auth -> loadProfile -> loadPermissions)
  // =========================================================================
  {
    testIndex: 3,
    fileName: 'src/network/auth/session.test.ts',
    testName: 'Полный цикл авторизации и загрузки прав',
    startTime: t0 + 50,
    finishTime: t0 + 210,
    result: true,
    results: [
      {
        startTime: t0 + 50,
        finishTime: t0 + 51,
        operation: 'testInit',
        result: true,
      },
    ],
    testingValues: [],
    events: [
      {
        name: 'authRequest',
        description: 'Запрос JWT-токена',
        startTime: t0 + 52,
        happendTime: t0 + 98,
        withResult: true,
        data: { token: 'jwt_v2_8841', userId: 101 },
        results: [
          {
            operation: 'execEventTest',
            toolName: 'eventFasterThan',
            recommendedTime: 60,
            progressTime: 46,
            result: true,
          },
        ],
        handlers: [
          {
            startTime: t0 + 99,
            finishTime: t0 + 102,
            result: true,
            results: [],
            testingValues: [
              {
                name: 'Валидация формата токена',
                value: 'jwt_v2_8841',
                results: [
                  {
                    operation: 'initValue',
                    startTime: t0 + 99,
                    finishTime: t0 + 100,
                    result: true,
                  },
                  {
                    operation: 'execValueTest',
                    toolName: 'mustBeTypeof',
                    description: 'Токен является строкой',
                    shortDescription: 'Тип соответствует ( "string" )',
                    fullDescription:
                      'Значение: "jwt_v2_8841" | Ожидаемые типы: ( "string" )',
                    startTime: t0 + 100,
                    finishTime: t0 + 101,
                    result: true,
                  },
                ],
              },
            ],
          },
        ],
        testingValues: [],
        chainEvents: [
          {
            name: 'loadProfile',
            description: 'Загрузка профиля пользователя',
            startTime: t0 + 103,
            happendTime: t0 + 155,
            withResult: true,
            data: { userId: 101, login: 'vales', role: 'architect' },
            results: [
              {
                operation: 'execEventTest',
                toolName: 'eventFasterThan',
                recommendedTime: 80,
                progressTime: 52,
                result: true,
              },
            ],
            handlers: [],
            testingValues: [],
            chainEvents: [
              {
                name: 'loadPermissions',
                description: 'Получение ACL-матрицы доступа',
                startTime: t0 + 156,
                happendTime: t0 + 195,
                withResult: true,
                data: ['read', 'write', 'deploy'],
                results: [
                  {
                    operation: 'execEventTest',
                    toolName: 'eventEarlierThan',
                    recommendedTime: 180,
                    progressTime: 145,
                    result: true,
                  },
                ],
                handlers: [
                  {
                    startTime: t0 + 196,
                    finishTime: t0 + 205,
                    result: true,
                    results: [],
                    testingValues: [
                      {
                        name: 'Проверка прав на деплой',
                        value: ['read', 'write', 'deploy'],
                        results: [
                          {
                            operation: 'initValue',
                            startTime: t0 + 196,
                            finishTime: t0 + 197,
                            result: true,
                          },
                          {
                            operation: 'execValueTest',
                            toolName: 'mustBeContainsEquals',
                            description: 'Содержит право deploy',
                            shortDescription: 'Содержит ожидаемые поля',
                            fullDescription:
                              'Объект: ["read","write","deploy"] | Ожидалось включение: ["deploy"]',
                            startTime: t0 + 197,
                            finishTime: t0 + 199,
                            result: true,
                          },
                        ],
                      },
                    ],
                  },
                ],
                testingValues: [],
                chainEvents: [],
              },
            ],
          },
        ],
      },
    ],
  },
  // =========================================================================
  // 5. Гонка параллельных событий (firstEvent + allEvents) с нарушением тайминга
  // =========================================================================
  {
    testIndex: 4,
    fileName: 'src/network/auth/session.test.ts',
    testName: 'Балансировка запросов между primary и replica узлами',
    startTime: t0 + 220,
    finishTime: t0 + 360,
    result: false,
    results: [
      {
        startTime: t0 + 220,
        finishTime: t0 + 221,
        operation: 'testInit',
        result: true,
      },
      {
        startTime: t0 + 222,
        finishTime: t0 + 265,
        operation: 'firstEventCheckpoint',
        description: 'firstEvent (replicaNode) из [primaryNode, replicaNode]',
        result: true,
      },
      {
        startTime: t0 + 222,
        finishTime: t0 + 350,
        operation: 'allEventsCheckpoint',
        description: 'allEvents: [primaryNode, replicaNode]',
        result: true,
      },
    ],
    testingValues: [],
    events: [
      {
        name: 'primaryNode',
        description: 'Ответ от основного сервера',
        startTime: t0 + 222,
        happendTime: t0 + 350,
        withResult: true,
        data: { latency: 128, status: 200 },
        results: [
          {
            operation: 'execEventTest',
            toolName: 'eventFasterThan',
            recommendedTime: 100,
            progressTime: 128,
            result: false,
          },
        ],
        handlers: [],
        testingValues: [],
        chainEvents: [],
      },
      {
        name: 'replicaNode',
        description: 'Ответ от резервной реплики',
        startTime: t0 + 222,
        happendTime: t0 + 265,
        withResult: true,
        data: { latency: 43, status: 200 },
        results: [
          {
            operation: 'execEventTest',
            toolName: 'eventFasterThan',
            recommendedTime: 100,
            progressTime: 43,
            result: true,
          },
        ],
        handlers: [],
        testingValues: [],
        chainEvents: [],
      },
    ],
  },

  // =========================================================================
  // 6. Критический таймаут события WebSocket
  // =========================================================================
  {
    testIndex: 5,
    fileName: 'src/network/ws/realtime.test.ts',
    testName: 'Подписка на поток телеметрии (таймаут)',
    startTime: t0 + 370,
    finishTime: t0 + 675,
    result: false,
    results: [
      {
        startTime: t0 + 370,
        finishTime: t0 + 371,
        operation: 'testInit',
        result: true,
      },
    ],
    testingValues: [],
    events: [
      {
        name: 'telemetryFrame',
        description: 'Ожидание первого пакета кадров от воркера',
        startTime: t0 + 372,
        errorTime: t0 + 672,
        isTimeout: true,
        error: { name: 'Error', message: 'event timeout failed' },
        results: [],
        handlers: [],
        testingValues: [],
        chainEvents: [],
      },
    ],
  },
  // =========================================================================
  // 7. Ошибка инициализации внутри тела теста (синхронное исключение)
  // =========================================================================
  {
    testIndex: 6,
    fileName: 'src/network/ws/realtime.test.ts',
    testName: 'Сборка бинарного буфера с невалидной длиной',
    startTime: t0 + 680,
    finishTime: t0 + 685,
    result: false,
    error: {
      name: 'RangeError',
      message: 'Invalid typed array length: -12',
      stack:
        'RangeError: Invalid typed array length: -12\n    at new Uint8Array (<anonymous>)\n    at realtime.test.ts:44:19',
    },
    results: [
      {
        startTime: t0 + 680,
        finishTime: t0 + 684,
        operation: 'testInit',
        result: false,
        error: {
          name: 'RangeError',
          message: 'Invalid typed array length: -12',
        },
      },
    ],
    testingValues: [],
    events: [],
  },

  // =========================================================================
  // 8. Нагрузочный бенчмарк реактивного графа (успешный, много проверок)
  // =========================================================================
  {
    testIndex: 7,
    fileName: 'src/reactivity/stateMachine.bench.test.ts',
    testName: 'Бенчмарк: 10 000 обновлений с keyDescriptor',
    startTime: t0 + 700,
    finishTime: t0 + 742,
    result: true,
    results: [
      {
        startTime: t0 + 700,
        finishTime: t0 + 701,
        operation: 'testInit',
        result: true,
      },
    ],
    testingValues: [
      {
        name: 'Прогон обновлений массива',
        value: { updatedNodes: 12, skippedNodes: 9988, elapsedMs: 18 },
        results: [
          {
            operation: 'initValue',
            startTime: t0 + 701,
            finishTime: t0 + 719,
            result: true,
          },
          {
            operation: 'execValueTest',
            toolName: 'mustBeFasterThan',
            description: 'Укладывается в бюджет кадра (30мс)',
            shortDescription: '18ms / лимит 30ms',
            fullDescription: 'Выполнено за 18ms (лимит: 30ms)',
            startTime: t0 + 719,
            finishTime: t0 + 720,
            result: true,
          },
          {
            operation: 'execValueTest',
            toolName: 'mustBeCrossedEquals',
            description: 'Отсечены лишние пересчёты',
            shortDescription: 'Общие поля совпадают',
            fullDescription:
              'Объект: {"updatedNodes":12,"skippedNodes":9988,"elapsedMs":18} | Образец: {"skippedNodes":9988}',
            startTime: t0 + 720,
            finishTime: t0 + 721,
            result: true,
          },
        ],
      },
    ],
    events: [],
  },
];
