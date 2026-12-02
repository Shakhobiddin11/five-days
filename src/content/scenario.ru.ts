import { FEATURE_IDS, LAYER_IDS } from '../engine/types';
import type { Feature, FeatureId, Layer, LayerId } from '../engine/types';
import { FEATURED_CASE } from './featuredCase.ru';

export const BUDGET_HOURS = 30;

export const FEATURE_BY_ID: Readonly<Record<FeatureId, Feature>> = {
  core: {
    id: 'core',
    title: 'Каркас, деплой, публичная ссылка',
    summary: 'Собрать основу сайта и открыть его по публичному адресу.',
    mandatory: true,
    mandatoryReason:
      'Требование ТЗ: сайт должен открываться по публичной ссылке.',
    hours: { self: 3, ai: 1 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'coreDefect',
      check: 'overflow',
      title: 'Каркас шире экрана телефона',
      impact:
        'Часть страницы уходит за край, появляется горизонтальная прокрутка.',
      reviewHint: 'Открыть сайт на узком экране и пройти по основным разделам.',
      reviewHours: 0.5,
      fixHours: 1.5,
      provenance: 'model',
    },
    previewBlock: 'header',
  },
  journey: {
    id: 'journey',
    title: 'Сценарий и механики',
    summary: 'Связать пять дней так, чтобы решения меняли ход проекта.',
    mandatory: true,
    mandatoryReason: 'Требование ТЗ: интерактивный сценарий с последствиями.',
    hours: { self: 7, ai: 3 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'journeyDefect',
      check: FEATURED_CASE.defectCheck,
      title: 'По кнопке сложно попасть',
      impact: 'На телефоне легко нажать рядом и не перейти к следующему шагу.',
      reviewHint: 'Пройти сценарий пальцем на телефоне.',
      reviewHours: 1,
      fixHours: 2,
      provenance: 'model',
    },
    previewBlock: 'journey',
  },
  workflow: {
    id: 'workflow',
    title: 'Раздел AI Workflow',
    summary: 'Показать, что делал AI и как проверялась его работа.',
    mandatory: true,
    mandatoryReason: 'Требование ТЗ: раздел AI Workflow.',
    hours: { self: 3, ai: 1.5 },
    aiTool: 'claude-code',
    aiFailure: {
      defect: 'workflowDefect',
      check: 'contrast',
      title: 'Подписи в AI Workflow слишком светлые',
      impact: 'Заметки к решениям трудно прочитать на бумажном фоне.',
      reviewHint: 'Измерить контраст основного и второстепенного текста.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'workflow',
  },
  stack: {
    id: 'stack',
    title: 'Раздел «Стек»',
    summary: 'Объяснить, из чего собран сайт и зачем нужны эти инструменты.',
    mandatory: true,
    mandatoryReason: 'Требование ТЗ: раздел «Стек».',
    hours: { self: 1, ai: 0.5 },
    aiTool: 'chatgpt',
    aiFailure: {
      defect: 'stackDefect',
      check: 'altText',
      title: 'У логотипов нет текстовых альтернатив',
      impact: 'Экранный диктор не передаёт названия инструментов с картинок.',
      reviewHint: 'Проверить, как раздел звучит с экранным диктором.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'stack',
  },
  comparison: {
    id: 'comparison',
    title: 'Финал «Твоя неделя / Моя неделя»',
    summary:
      'Сопоставить прохождение посетителя с реальной работой над сайтом.',
    mandatory: true,
    mandatoryReason:
      'Без сравнения недель не получится показать, что ушло в релиз.',
    hours: { self: 3, ai: 1.5 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'comparisonDefect',
      check: 'accessibleName',
      title: 'Кнопка сравнения не имеет названия',
      impact: 'Экранный диктор не сообщает, что делает кнопка с иконкой.',
      reviewHint:
        'Проверить, как экранный диктор называет элементы управления в финале.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'comparison',
  },
  share: {
    id: 'share',
    title: 'Ссылка на результат',
    summary: 'Дать возможность сохранить и отправить своё прохождение.',
    mandatory: true,
    mandatoryReason:
      'Ссылка нужна, чтобы открыть итог недели на другом устройстве.',
    hours: { self: 1, ai: 0.5 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'shareDefect',
      check: 'stateLost',
      title: 'Ссылка не восстанавливает прохождение',
      impact:
        'Получатель открывает пустой сценарий вместо отправленного результата.',
      reviewHint: 'Открыть ссылку в новом окне и сравнить результат.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'share',
  },
  chat: {
    id: 'chat',
    title: 'AI-чат с посетителем',
    summary: 'Показать в превью окно для вопросов о проекте.',
    mandatory: false,
    hours: { self: 8, ai: 3 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'chatDefect',
      check: 'secretInClient',
      title: 'Ключ доступа попал бы в клиентскую сборку',
      impact:
        'Посетитель мог бы извлечь ключ и делать запросы за счёт владельца.',
      reviewHint:
        'Просмотреть клиентскую сборку и проверить, откуда берутся настройки.',
      reviewHours: 1.5,
      fixHours: 3,
      provenance: 'model',
    },
    previewBlock: 'chat',
  },
  scene3d: {
    id: 'scene3d',
    title: '3D-сцена на главной',
    summary: 'Добавить в превью главной страницы объёмную сцену.',
    mandatory: false,
    hours: { self: 6, ai: 2.5 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'scene3dDefect',
      check: 'bundleBudget',
      title: 'Сборка превышает лимит по размеру',
      impact: 'На слабом соединении первый экран открывается медленнее.',
      reviewHint: 'Проверить размер сборки и загрузку на медленном соединении.',
      reviewHours: 1,
      fixHours: 2,
      provenance: 'model',
    },
    previewBlock: 'scene3d',
  },
  darkTheme: {
    id: 'darkTheme',
    title: 'Тёмная тема',
    summary: 'Добавить в превью вариант страницы для тёмного экрана.',
    mandatory: false,
    hours: { self: 2, ai: 1 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'darkThemeDefect',
      check: 'contrast',
      title: 'В тёмной теме теряется текст',
      impact: 'Подписи почти сливаются с фоном после переключения темы.',
      reviewHint: 'Переключить тему и проверить читаемость подписей.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'themeToggle',
  },
  english: {
    id: 'english',
    title: 'Английская версия',
    summary: 'Показать в превью переключение языка сайта.',
    mandatory: false,
    hours: { self: 3, ai: 1 },
    aiTool: 'chatgpt',
    aiFailure: {
      defect: 'englishDefect',
      check: 'mixedLanguage',
      title: 'Часть интерфейса осталась без перевода',
      impact:
        'После выбора одного языка в интерфейсе встречаются строки на другом.',
      reviewHint: 'Пройти по всем экранам в выбранном языке.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'langToggle',
  },
  sound: {
    id: 'sound',
    title: 'Звуковое оформление',
    summary: 'Показать в превью настройки звука для переходов.',
    mandatory: false,
    hours: { self: 2, ai: 0.5 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'soundDefect',
      check: 'autoplayAudio',
      title: 'Звук включается без согласия',
      impact: 'Сайт может неожиданно зазвучать при открытии.',
      reviewHint:
        'Проверить, как звук ведёт себя при первом открытии страницы.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'soundToggle',
  },
  onboarding: {
    id: 'onboarding',
    title: 'Анимированный онбординг',
    summary: 'Показать в превью короткое знакомство со сценарием.',
    mandatory: false,
    hours: { self: 2.5, ai: 1 },
    aiTool: 'codex',
    aiFailure: {
      defect: 'onboardingDefect',
      check: 'noSkip',
      title: 'Вводную подсказку нельзя пропустить',
      impact: 'Нельзя сразу начать сценарий, даже если правила уже знакомы.',
      reviewHint: 'Проверить обычный и сокращённый путь к первому дню.',
      reviewHours: 0.5,
      fixHours: 1,
      provenance: 'model',
    },
    previewBlock: 'onboarding',
  },
};

export const LAYER_BY_ID: Readonly<Record<LayerId, Layer>> = {
  design: {
    id: 'design',
    title: 'Дизайн-система',
    summary: 'Собирает превью из единой типографики, сетки и цветов.',
    hours: 4,
  },
  motion: {
    id: 'motion',
    title: 'Моушн',
    summary: 'Плавно показывает появление и смену блоков в превью.',
    hours: 2,
  },
  mobile: {
    id: 'mobile',
    title: 'Мобильная адаптация',
    summary: 'Перестраивает сетку под узкий экран.',
    hours: 3,
    missingFinding: {
      check: 'overflow',
      title: 'Страница не помещается на телефоне',
      impact: 'Часть содержимого видна только после горизонтальной прокрутки.',
    },
  },
  a11y: {
    id: 'a11y',
    title: 'Доступность',
    summary: 'Делает базовые подписи читаемыми и выделяет фокус.',
    hours: 2,
    missingFinding: {
      check: 'contrast',
      title: 'Второстепенный текст плохо читается',
      impact: 'Тусклые подписи на светлом фоне легко пропустить.',
    },
  },
  tests: {
    id: 'tests',
    title: 'Автотесты',
    summary: 'Добавляет автоматические проверки основных сценариев.',
    hours: 3,
    missingFinding: {
      check: 'noTests',
      title: 'Регрессии некому ловить',
      impact:
        'Изменение может сломать рабочий путь, и это заметят уже после релиза.',
    },
  },
};

export const FEATURES: readonly Feature[] = FEATURE_IDS.map(
  (id) => FEATURE_BY_ID[id],
);
export const LAYERS: readonly Layer[] = LAYER_IDS.map((id) => LAYER_BY_ID[id]);
export const MANDATORY_FEATURE_IDS: readonly FeatureId[] = FEATURES.filter(
  (feature) => feature.mandatory,
).map(({ id }) => id);
export const OPTIONAL_FEATURE_IDS: readonly FeatureId[] = FEATURES.filter(
  (feature) => !feature.mandatory,
).map(({ id }) => id);
export const SELF_REASONABLE: readonly FeatureId[] = ['stack', 'share'];
