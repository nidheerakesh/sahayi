import { useId, useState } from 'react';
import type { ChangeEvent } from 'react';
import type { Lesson } from '../../types/content';
import { fromLesson, problems } from './model';
import type { Draft } from './model';
import { tx } from './text';

type Props = { onLoad: (d: Draft) => void };
type Msg = { ok: boolean; lines: string[] };

export default function ImportPanel({ onLoad }: Props) {
  const fid = useId();
  const [msg, setMsg] = useState<Msg | null>(null);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    let v: unknown;
    try {
      v = JSON.parse(await f.text());
    } catch {
      setMsg({ ok: false, lines: [tx('author.import.bad')] });
      return;
    }
    const errs = problems(v);
    if (errs.length > 0) {
      setMsg({ ok: false, lines: [tx('author.import.bad'), ...errs] });
      return;
    }
    onLoad(fromLesson(v as Lesson));
    setMsg({ ok: true, lines: [tx('author.import.ok')] });
  };

  return (
    <section className="author-sec" data-testid="import">
      <h2>{tx('author.import.h')}</h2>
      <div className="author-field">
        <label htmlFor={fid}>{tx('author.import.file')}</label>
        <input id={fid} type="file" accept=".json,application/json" onChange={pick} data-testid="import-file" />
      </div>
      {msg ? (
        <div data-testid="import-msg">
          <p className={msg.ok ? '' : 'author-err'}>{msg.lines[0]}</p>
          {msg.lines.length > 1 ? (
            <ul className="author-list">
              {msg.lines.slice(1).map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
