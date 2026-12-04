import { useEffect, useState } from 'react';
import Icon from '../../components/Icon';
import { useT } from '../../lib/i18n';
import { useSettings } from '../../store';
import type { DrillApp } from '../../types/content';
import { apps } from './apps';
import Tap from './Tap';
import { SimContext, initSim } from './sim';
import type { Sim, SimState } from './sim';
import { isTarget, screenOf } from './targets';
import type { SimScreen } from './targets';
import './practice.css';

type Props = { start: DrillApp; hl: string | null; onTap: (id: string) => void };

export default function Frame({ start, hl, onTap }: Props) {
  const t = useT();
  const { nav } = useSettings();
  const [stack, setStack] = useState<SimScreen[]>([start]);
  const [st, setStSt] = useState<SimState>(initSim);
  const screen = stack[stack.length - 1];
  const go = (s: SimScreen) => setStack((p) => [...p, s]);
  const back = () => setStack((p) => (p.length > 1 ? p.slice(0, -1) : ['home']));
  const home = () => setStack(['home']);
  const setSt = (p: Partial<SimState>) => setStSt((s) => ({ ...s, ...p }));

  useEffect(() => {
    if (!hl || !isTarget(hl)) return;
    const s = screenOf(hl);
    setStack((p) => (p[p.length - 1] === s ? p : [...p, s]));
  }, [hl]);

  const ctx: Sim = { screen, go, back, home, hl, st, setSt };
  const App = apps[screen];

  const tapped = (e: React.MouseEvent<HTMLDivElement>) => {
    const id = (e.target as HTMLElement).closest('[data-sim]')?.getAttribute('data-sim');
    if (id) onTap(id);
  };

  return (
    <SimContext.Provider value={ctx}>
      <div className="sim-phone" data-testid="phone" role="group" aria-label={t('practice.frame')} onClickCapture={tapped}>
        <div className="sim-status">
          <span>10:30</span>
          <span className="sim-icons">
            <Icon name="signal_cellular_alt" size={20} label={t('practice.signal')} />
            <Icon name={st.wifi ? 'wifi' : 'wifi_off'} size={20} label={t('practice.wifi')} />
            <Icon name="battery_full" size={20} label={t('practice.battery')} />
          </span>
        </div>
        <div className="sim-screen" key={screen}>
          {App ? <App /> : null}
        </div>
        {nav === 'gestures' ? (
          <nav className="sim-gnav">
            <Tap id="nav-back" className="sim-gback" label={t('nav.back')} onClick={back}>
              <Icon name="arrow_back" size={24} />
            </Tap>
            <Tap id="nav-home" className="sim-handle" label={t('nav.home')} onClick={home}>
              <span className="sim-handle-line" />
            </Tap>
          </nav>
        ) : (
          <nav className="sim-nav">
            <Tap id="nav-back" className="sim-navbtn" label={t('nav.back')} onClick={back}>
              <Icon name="arrow_back" size={28} />
            </Tap>
            <Tap id="nav-home" className="sim-navbtn" label={t('nav.home')} onClick={home}>
              <Icon name="home" size={28} />
            </Tap>
            <Tap id="nav-recents" className="sim-navbtn" label={t('practice.nav.recents')}>
              <Icon name="crop_square" size={28} />
            </Tap>
          </nav>
        )}
      </div>
    </SimContext.Provider>
  );
}
