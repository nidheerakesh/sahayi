import { useId } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import ShareLink from '../family/ShareLink';
import { configured } from '../family/sync';
import { useStore } from '../../store';
import type { Scale, Settings } from '../../store';
import './settings.css';

const langs: Settings['lang'][] = ['ml', 'en', 'both'];
const scales: Scale[] = [1, 1.25, 1.5, 1.75, 2];
const version: string = import.meta.env.VITE_VERSION ?? 'dev';
const buildDate: string = import.meta.env.VITE_BUILD_DATE ?? '';

const digitsOnly = (s: string) => s.replace(/\D/g, '');

type Opt<V> = { v: V; label: ReactNode; testId: string };

function Opts<V extends string | number>({ opts, value, onPick }: { opts: Opt<V>[]; value: V; onPick: (v: V) => void }) {
  return (
    <div className="stg-opts" role="radiogroup">
      {opts.map((o) => {
        const on = o.v === value;
        return (
          <button
            key={String(o.v)}
            type="button"
            role="radio"
            aria-checked={on}
            className={`big stg-opt ${on ? 'on' : 'secondary'}`}
            onClick={() => onPick(o.v)}
            data-testid={o.testId}
          >
            <Icon name={on ? 'check_circle' : 'radio_button_unchecked'} />
            <span className="big-t">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Sec({ k, children }: { k: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className="stg-sec" aria-labelledby={id}>
      <h2 id={id}>
        <LangText k={k} />
      </h2>
      {children}
    </section>
  );
}

export default function Feature() {
  const st = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  return (
    <Screen titleKey="route.settings">
      <LangText as="p" className="stg-saved" k="settings.saved" />
      <Sec k="settings.language">
        <Opts
          value={st.lang}
          onPick={(v) => setSettings({ lang: v })}
          opts={langs.map((l) => ({ v: l, label: <LangText k={`settings.lang.${l}`} />, testId: `lang-${l}` }))}
        />
      </Sec>
      <Sec k="settings.scale">
        <LangText as="p" className="stg-preview" k="settings.scale.preview" />
        <Opts
          value={st.scale}
          onPick={(v) => setSettings({ scale: v })}
          opts={scales.map((s) => ({ v: s, label: `${Math.round(s * 100)}%`, testId: `scale-${s}` }))}
        />
      </Sec>
      <Sec k="settings.contrast">
        <button
          type="button"
          role="switch"
          aria-checked={st.contrast}
          className={`big stg-opt ${st.contrast ? 'on' : 'secondary'}`}
          onClick={() => setSettings({ contrast: !st.contrast })}
          data-testid="contrast"
        >
          <Icon name={st.contrast ? 'toggle_on' : 'toggle_off'} size={36} />
          <LangText k={st.contrast ? 'settings.contrast.on' : 'settings.contrast.off'} />
        </button>
      </Sec>
      <Sec k="route.phone">
        <LangText as="p" k={st.brand ? `phone.brand.${st.brand}` : 'phone.row.none'} />
        <LangText as="p" k={st.nav ? `phone.nav.${st.nav}` : 'phone.row.none'} />
        <Link to="/phone" className="big secondary" data-testid="phone-change">
          <span className="big-t">
            <LangText k="phone.row.change" />
          </span>
        </Link>
      </Sec>
      <label className="stg-field">
        <LangText as="span" className="stg-lbl" k="settings.name" />
        <input
          className="stg-in"
          type="text"
          autoComplete="given-name"
          value={st.name}
          onChange={(e) => setSettings({ name: e.target.value })}
          data-testid="name"
        />
      </label>
      <label className="stg-field">
        <LangText as="span" className="stg-lbl" k="settings.address" />
        <input
          className="stg-in"
          type="text"
          value={st.address}
          onChange={(e) => setSettings({ address: e.target.value })}
          data-testid="address"
        />
        <LangText as="span" className="stg-hint" k="settings.address.hint" />
      </label>
      <label className="stg-field">
        <LangText as="span" className="stg-lbl" k="settings.family" />
        <input
          className="stg-in"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="91XXXXXXXXXX"
          value={st.familyPhone}
          onChange={(e) => setSettings({ familyPhone: digitsOnly(e.target.value) })}
          data-testid="family"
        />
        <LangText as="span" className="stg-hint" k="settings.family.hint" />
      </label>
      <Sec k="family.sync">
        <button
          type="button"
          role="switch"
          aria-checked={st.sync}
          className={`big stg-opt ${st.sync ? 'on' : 'secondary'}`}
          onClick={() => setSettings({ sync: !st.sync })}
          data-testid="sync"
        >
          <Icon name={st.sync ? 'toggle_on' : 'toggle_off'} size={36} />
          <LangText k={st.sync ? 'family.sync.on' : 'family.sync.off'} />
        </button>
        <LangText as="p" className="stg-hint" k="family.sync.hint" />
        {st.sync && configured() ? <ShareLink /> : null}
        {configured() ? null : <LangText as="p" className="stg-hint" k="family.sync.setup" />}
      </Sec>
      <footer className="stg-ver">
        <LangText k="settings.version" vars={{ v: version }} />
        {buildDate ? <span className="stg-date"> {buildDate}</span> : null}
      </footer>
    </Screen>
  );
}
