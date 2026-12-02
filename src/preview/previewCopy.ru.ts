import type {
  LayerId,
  PreviewBlockId,
  PreviewStage,
  PreviewState,
} from '../engine/types';

export const BLOCK_LABELS: Record<PreviewBlockId, string> = {
  header: 'Шапка',
  hero: 'Первый экран',
  journey: 'Пять дней',
  workflow: 'AI Workflow',
  stack: 'Стек',
  comparison: 'Твоя неделя / Моя неделя',
  share: 'Ссылка на результат',
  chat: 'AI-чат',
  scene3d: '3D-сцена',
  themeToggle: 'Тёмная тема',
  langToggle: 'Английская версия',
  soundToggle: 'Звук',
  onboarding: 'Знакомство',
  footer: 'Подвал',
};

const STAGES: Record<PreviewStage, string> = {
  empty: 'пустой экран',
  wireframe: 'каркас',
  content: 'содержимое',
  assembled: 'собранный сайт',
};

const LAYERS: Record<LayerId, string> = {
  design: 'дизайн',
  motion: 'моушн',
  mobile: 'мобильная адаптация',
  a11y: 'доступность',
  tests: 'автотесты',
};

export const PREVIEW_COPY = {
  model: 'Модель',
  device: { phone: 'Телефон', desktop: 'Компьютер' },
  deviceGroup: 'Устройство превью',
  intro: 'Пять дней и 30 рабочих часов. Собери свою версию релиза.',
  tagline: 'Производственный журнал',
  days: 'Этапы работы',
  day: (day: number) => `День ${day}`,
  workflow: 'Задачи, промпты, ревью и исправления.',
  stack: 'React · TypeScript · Vite',
  stackLogo: 'Значок кода',
  comparison: 'Два пути к одному релизу.',
  comparisonOpen: 'Открыть сравнение',
  share: 'Скопировать ссылку',
  shareLost: 'Ссылка не сохраняет выбор',
  chat: 'Спросить о проекте',
  chatRisk: 'Ключ виден в клиенте',
  scene: 'Сцена на первом экране',
  sceneHeavy: 'Тяжёлая сцена замедляет загрузку',
  theme: 'Тема',
  language: 'EN',
  languageMixed: 'Start week · Начать неделю',
  sound: 'Звук',
  soundAuto: 'Звук при запуске',
  onboarding: 'Выбери объём работы и собери релиз.',
  onboardingNext: 'Дальше',
  onboardingSkip: 'Пропустить',
  tests: 'Автотесты включены',
  secondary: 'Сборка · ревью · выпуск',
  summary: (state: PreviewState) => {
    const assembled = state.stage === 'assembled';
    const blocks = state.stage === 'empty' ? 0 : new Set(state.blocks).size;
    const layers = assembled ? state.layers.map((layer) => LAYERS[layer]) : [];
    const defects = assembled ? new Set(state.defects).size : 0;
    return `Превью — ${STAGES[state.stage]}. Блоков: ${blocks}. Слои: ${layers.join(', ') || 'нет'}. Известные дефекты: ${defects}.`;
  },
} as const;
