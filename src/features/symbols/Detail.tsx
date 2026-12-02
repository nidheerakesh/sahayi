import { useState } from 'react';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { useT } from '../../lib/i18n';
import { useSettings } from '../../store';
import type { SymbolEntry } from '../../types/content';
import { shotUrl } from './model';
import { speak } from './speak';
import type { SpeakResult } from './speak';
import './symbols.css';

type Props = { s: SymbolEntry };

export default function Detail({ s }: Props) {
  const t = useT();
  const lang = useSettings().lang;
  const [res, setRes] = useState<SpeakResult | ''>('');
  const shot = shotUrl(s.screenshot);

  return (
    <Screen>
      <div className="sym">
        {shot ? (
          <img className="sym-shot" src={shot} alt={t.text(s.name)} />
        ) : (
          <div className="sym-big">
            <Icon name={s.icon} size={120} />
          </div>
        )}

        <LangText as="h1" text={s.name} />

        <section className="sym-sec">
          <LangText as="h2" k="symbols.meaning" />
          <LangText as="p" text={s.meaning} />
        </section>

        <section className="sym-sec">
          <LangText as="h2" k="symbols.where" />
          <LangText as="p" text={s.where} />
        </section>

        <section className="sym-sec">
          <LangText as="h2" k="symbols.todo" />
          <LangText as="p" text={s.todo} />
        </section>

        {s.danger ? (
          <section className="sym-danger" data-testid="danger">
            <div className="sym-danger-h">
              <Icon name="warning" size={40} label={t('symbols.danger')} />
              <LangText as="strong" k="symbols.danger" />
            </div>
            <LangText as="p" text={s.danger} />
          </section>
        ) : null}

        <button
          type="button"
          className="big primary"
          data-testid="listen"
          onClick={() => setRes(speak(s, lang))}
        >
          <Icon name="volume_up" />
          <span className="big-t">
            <LangText k="symbols.listen" />
          </span>
        </button>

        {res === 'novoice' ? (
          <p role="status" data-testid="voice-note">
            <LangText k="symbols.no_voice" />
          </p>
        ) : null}
      </div>
    </Screen>
  );
}
