import { useEffect, useId, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { brandOf, detectModel } from '../../lib/detect';
import { lookup } from '../../lib/i18n';
import { useStore } from '../../store';
import type { Settings } from '../../store';
import '../settings/settings.css';
import './phone.css';

type Opt<V> = { v: V; k: string; art?: ReactNode };

const brands: Opt<Settings['brand']>[] = [
  { v: 'samsung', k: 'phone.brand.samsung' },
  { v: 'xiaomi', k: 'phone.brand.xiaomi' },
  { v: 'vivo', k: 'phone.brand.vivo' },
  { v: 'oppo', k: 'phone.brand.oppo' },
  { v: 'other', k: 'phone.brand.other' },
];

const buttonsArt = (
  <svg className="phone-art" viewBox="0 0 120 36" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="118" height="34" rx="8" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M24 12 L16 18 L24 24 Z" fill="currentColor" />
    <circle cx="60" cy="18" r="5.5" fill="currentColor" />
    <rect x="90" y="12" width="12" height="12" rx="2" fill="currentColor" />
  </svg>
);

const gesturesArt = (
  <svg className="phone-art" viewBox="0 0 120 36" aria-hidden="true" focusable="false">
    <rect x="1" y="1" width="118" height="34" rx="8" fill="none" stroke="currentColor" strokeWidth="2" />
    <rect x="37" y="23" width="46" height="4" rx="2" fill="currentColor" />
  </svg>
);

const navs: Opt<Settings['nav']>[] = [
  { v: 'buttons', k: 'phone.nav.buttons', art: buttonsArt },
  { v: 'gestures', k: 'phone.nav.gestures', art: gesturesArt },
];

function Q<V extends string>({
  k,
  hint,
  opts,
  value,
  onPick,
  testPrefix,
}: {
  k: string;
  hint: string;
  opts: Opt<V>[];
  value: V | '';
  onPick: (v: V) => void;
  testPrefix: string;
}) {
  const id = useId();
  const art = opts[0].art !== undefined;
  return (
    <section className="stg-sec" aria-labelledby={id}>
      <h2 id={id}>
        <LangText k={k} />
      </h2>
      <LangText as="p" className="stg-hint" k={hint} />
      <div className="stg-opts" role="radiogroup" aria-labelledby={id}>
        {opts.map((o) => {
          const on = o.v === value;
          return (
            <button
              key={o.v}
              type="button"
              role="radio"
              aria-checked={on}
              className={`big stg-opt ${art ? 'phone-nav ' : ''}${on ? 'on' : 'secondary'}`}
              onClick={() => onPick(o.v)}
              data-testid={`${testPrefix}-${o.v}`}
            >
              <Icon name={on ? 'check_circle' : 'radio_button_unchecked'} />
              <span className="big-t">
                <LangText k={o.k} />
                {o.art}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function Feature() {
  const st = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const nav = useNavigate();
  const loc = useLocation();
  const done = () => (loc.key === 'default' ? nav('/') : nav(-1));
  const [model, setModel] = useState('');
  const [no, setNo] = useState(false);
  const guess = brandOf(model);

  useEffect(() => {
    let live = true;
    void detectModel().then((m) => {
      if (live) setModel(m);
    });
    return () => {
      live = false;
    };
  }, []);

  return (
    <Screen titleKey="route.phone">
      {guess && st.brand === '' && !no ? (
        <section className="stg-sec phone-detect" data-testid="detect">
          <LangText as="p" k="phone.detect" vars={{ brand: lookup('en', `phone.brand.${guess}`), model }} />
          <button
            type="button"
            className="big primary"
            onClick={() => setSettings({ brand: guess })}
            data-testid="detect-yes"
          >
            <Icon name="check" />
            <span className="big-t">
              <LangText k="phone.detect.yes" />
            </span>
          </button>
          <button type="button" className="big secondary" onClick={() => setNo(true)} data-testid="detect-no">
            <Icon name="close" />
            <span className="big-t">
              <LangText k="phone.detect.no" />
            </span>
          </button>
        </section>
      ) : null}
      <Q
        k="phone.brand.q"
        hint="phone.brand.hint"
        opts={brands}
        value={st.brand}
        onPick={(v) => setSettings({ brand: v })}
        testPrefix="brand"
      />
      <Q
        k="phone.nav.q"
        hint="phone.nav.hint"
        opts={navs}
        value={st.nav}
        onPick={(v) => setSettings({ nav: v })}
        testPrefix="nav"
      />
      <button type="button" className="big primary" onClick={done} data-testid="done">
        <Icon name="check" />
        <span className="big-t">
          <LangText k="phone.save" />
        </span>
      </button>
    </Screen>
  );
}
