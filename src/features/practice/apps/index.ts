import type { ComponentType } from 'react';
import type { SimScreen } from '../targets';
import Apps from './Apps';
import Camera from './Camera';
import Chat from './Chat';
import ContactForm from './ContactForm';
import Contacts from './Contacts';
import Dialer from './Dialer';
import { Calculator, Clock, Gallery } from './Extra';
import Home from './Home';
import Messages from './Messages';
import Pay from './Pay';
import PayConfirm from './PayConfirm';
import Quick from './Quick';
import Settings from './Settings';

export const apps: Partial<Record<SimScreen, ComponentType>> = {
  home: Home,
  phone: Dialer,
  contacts: Contacts,
  'contact-form': ContactForm,
  messages: Messages,
  chat: Chat,
  camera: Camera,
  settings: Settings,
  pay: Pay,
  'pay-confirm': PayConfirm,
  apps: Apps,
  quick: Quick,
  clock: Clock,
  calculator: Calculator,
  gallery: Gallery,
};
