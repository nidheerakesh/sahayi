import { useState } from 'react';
import Icon from '../../components/Icon';
import { saveText } from './io';
import { buildLesson, problems } from './model';
import type { Draft } from './model';
import { tx } from './text';

export default function ExportPanel({ d }: { d: Draft }) {
  const [errs, setErrs] = useState<string[] | null>(null);

  const go = () => {
    const l = buildLesson(d);
    const e = problems(l);
    setErrs(e);
    if (e.length === 0) saveText(`${JSON.stringify(l, null, 2)}\n`, `${d.id}.json`);
  };

  return (
    <section className="author-sec" data-testid="export">
      <h2>{tx('author.export.h')}</h2>
      <p>{tx('author.todo')}</p>
      <button type="button" className="author-btn primary" onClick={go} data-testid="export-json">
        <Icon name="download" />
        {tx('author.export.json')}
      </button>
      {errs && errs.length === 0 ? <p data-testid="export-ok">{tx('author.export.ok')}</p> : null}
      {errs && errs.length > 0 ? (
        <div data-testid="export-errors">
          <p className="author-err">{tx('author.export.bad')}</p>
          <ul className="author-list">
            {errs.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
