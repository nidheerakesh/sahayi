import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { lookup, useT } from '../lib/i18n';
import { useStore } from '../store';
import type { Settings } from '../store';
import type { T } from '../types/content';
import Icon from './Icon';
import LangText from './LangText';

type Props = {
  title?: T;
  titleKey?: string;
  children?: ReactNode;
};

const order: Settings['lang'][] = ['ml', 'en', 'both'];

export default function Screen({ title, titleKey, children }: Props) {
  const t = useT();
  const nav = useNavigate();
  const loc = useLocation();
  const lang = useStore((s) => s.settings.lang);
  const setSettings = useStore((s) => s.setSettings);
  const next = order[(order.indexOf(lang) + 1) % order.length];
  const back = () => (loc.key === 'default' ? nav('/') : nav(-1));
  return (
    <div className="screen">
      <header className="hdr">
        <button type="button" className="hbtn" onClick={back} aria-label={t('nav.back')}>
          <Icon name="arrow_back" />
          <LangText k="nav.back" />
        </button>
        <Link to="/" className="hbtn" aria-label={t('nav.home')}>
          <Icon name="home" />
          <LangText k="nav.home" />
        </Link>
        <button
          type="button"
          className="hbtn lang"
          onClick={() => setSettings({ lang: next })}
          aria-label={`${lookup(lang === 'en' ? 'en' : 'ml', `lang.${lang}`)}, ${t('lang.toggle')}`}
        >
          <Icon name="translate" />
          <span>{lookup(lang === 'en' ? 'en' : 'ml', `lang.${lang}`)}</span>
        </button>
      </header>
      <main className="body">
        {title || titleKey ? <LangText as="h1" text={title} k={titleKey} /> : null}
        {children}
      </main>
    </div>
  );
}
