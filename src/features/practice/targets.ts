export type SimScreen =
  | 'home'
  | 'phone'
  | 'contacts'
  | 'contact-form'
  | 'messages'
  | 'chat'
  | 'camera'
  | 'settings'
  | 'pay'
  | 'pay-confirm'
  | 'apps'
  | 'quick'
  | 'clock'
  | 'calculator'
  | 'gallery';

export const targets = {
  'app-phone': 'home',
  'app-contacts': 'home',
  'app-messages': 'home',
  'app-chat': 'home',
  'app-camera': 'home',
  'app-settings': 'home',
  'app-pay': 'home',
  'nav-back': 'home',
  'nav-home': 'home',
  'nav-recents': 'home',
  'more-apps': 'home',
  'status-pull': 'home',
  'app-clock': 'apps',
  'app-calculator': 'apps',
  'app-gallery': 'apps',
  'qs-wifi': 'quick',
  'qs-bluetooth': 'quick',
  'qs-torch': 'quick',
  'qs-airplane': 'quick',
  'key-0': 'phone',
  'key-1': 'phone',
  'key-2': 'phone',
  'key-3': 'phone',
  'key-4': 'phone',
  'key-5': 'phone',
  'key-6': 'phone',
  'key-7': 'phone',
  'key-8': 'phone',
  'key-9': 'phone',
  'key-delete': 'phone',
  call: 'phone',
  'contact-add': 'contacts',
  'preset-name-amma': 'contact-form',
  'preset-name-ravi': 'contact-form',
  'preset-number-1': 'contact-form',
  'preset-number-2': 'contact-form',
  'contact-save': 'contact-form',
  'contact-cancel': 'contact-form',
  'thread-amma': 'messages',
  'thread-ravi': 'messages',
  'chat-mic': 'chat',
  'chat-send': 'chat',
  shutter: 'camera',
  'toggle-wifi': 'settings',
  'toggle-bluetooth': 'settings',
  'toggle-airplane': 'settings',
  'pay-eye': 'pay',
  'pay-scan': 'pay',
  'pay-contact': 'pay',
  'pay-confirm': 'pay-confirm',
  'pay-cancel': 'pay-confirm',
} as const satisfies Record<string, SimScreen>;

export type Target = keyof typeof targets;

export const isTarget = (s: string): s is Target => (Object.keys(targets) as string[]).includes(s);

export const screenOf = (t: Target): SimScreen => targets[t];
