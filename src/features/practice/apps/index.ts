import type { ComponentType } from 'react';
import type { SimScreen } from '../targets';
import ContactForm from './ContactForm';
import Contacts from './Contacts';
import Dialer from './Dialer';
import Home from './Home';

export const apps: Partial<Record<SimScreen, ComponentType>> = {
  home: Home,
  phone: Dialer,
  contacts: Contacts,
  'contact-form': ContactForm,
};
