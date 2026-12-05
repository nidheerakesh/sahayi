export type Lang = 'ml' | 'en';

export type T = { ml: string; en: string };

export type Mark = { x: number; y: number; r?: number; kind: 'circle' | 'arrow' };

export type Brand = 'samsung' | 'xiaomi' | 'vivo' | 'oppo';
export type Nav = 'buttons' | 'gestures';

export type Variant = { brand?: Brand[]; nav?: Nav; text: T; image?: string; mark?: Mark; why?: T };

export type Step = {
  text: T;
  image?: string;
  mark?: Mark;
  why?: T;
  audio?: boolean;
  vary?: Variant[];
};

export type Choice = { text: T; correct: boolean; feedback: T };

export type Scenario = {
  kind: 'sms' | 'whatsapp' | 'call' | 'popup';
  from: T;
  message: T;
  choices: Choice[];
};

export type LessonType = 'guide' | 'symbol-quiz' | 'challenge' | 'safety-scenario' | 'review';

export type Lesson = {
  id: string;
  level: 1 | 2 | 3 | 4 | 5;
  module: string;
  order: number;
  type: LessonType;
  title: T;
  summary: T;
  icon: string;
  requires?: string[];
  todoReview?: boolean;
  steps?: Step[];
  scenario?: Scenario;
  quiz?: { symbols: string[] };
  rule?: T;
};

export type SymbolCategory =
  | 'status'
  | 'navigation'
  | 'buttons'
  | 'messaging'
  | 'payments'
  | 'warnings';

export type SymbolEntry = {
  id: string;
  category: SymbolCategory;
  icon: string;
  name: T;
  meaning: T;
  where: T;
  todo: T;
  danger?: T;
  screenshot?: string;
  todoReview?: boolean;
};

export type DrillApp =
  | 'home'
  | 'phone'
  | 'contacts'
  | 'messages'
  | 'chat'
  | 'camera'
  | 'settings'
  | 'pay';

export type Drill = {
  id: string;
  title: T;
  app: DrillApp;
  steps: DrillStep[];
  todoReview?: boolean;
};

export type DrillStep = { target: string; hint: T; vary?: { brand?: Brand[]; nav?: Nav; hint: T }[] };
