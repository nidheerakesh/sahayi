import { useEffect, useState } from 'react';
import { speak, stop } from '../lib/audio';
import type { Result } from '../lib/audio';
import { lookup, useT } from '../lib/i18n';
import type { Lang, T } from '../types/content';
import Icon from './Icon';

type Props = { lesson: string; step: number | string; text: T };

const langs: Lang[] = ['ml', 'en'];

export default function ListenButton({ lesson, step, text }: Props) {
  const t = useT();
  const [res, setRes] = useState<Result>();
  useEffect(() => stop, []);
  const key = res === 'no-voice' ? 'audio.noVoice' : res === 'unsupported' ? 'audio.unsupported' : '';
  const go = async () => setRes(await speak({ lesson, step, lang: t.lang, text }));
  return (
    <>
      <button type="button" className="big secondary" data-testid="listen" onClick={go}>
        <Icon name="volume_up" />
        <span className="big-t">{t('audio.listen')}</span>
      </button>
      <p role="status" style={{ margin: '12px 0 0' }}>
        {key
          ? langs.map((l) => (
              <span key={l} lang={l} style={{ display: 'block' }}>
                {lookup(l, key)}
              </span>
            ))
          : null}
      </p>
    </>
  );
}
