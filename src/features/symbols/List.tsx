import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { useT } from '../../lib/i18n';
import type { SymbolEntry } from '../../types/content';
import { cats, filterSymbols, isCat } from './model';
import './symbols.css';

type Props = { items: SymbolEntry[] };

function Tiles({ items }: Props) {
  return (
    <div className="sym-grid">
      {items.map((s) => (
        <Link key={s.id} to={`/symbols/${s.id}`} className="sym-tile" data-testid={`sym-${s.id}`}>
          <Icon name={s.icon} size={48} />
          <LangText as="span" text={s.name} className="sym-tn" />
        </Link>
      ))}
    </div>
  );
}

export default function List({ items }: Props) {
  const t = useT();
  const [sp] = useSearchParams();
  const [q, setQ] = useState('');
  const cat = sp.get('cat');
  const searching = q.trim() !== '';
  const hits = filterSymbols(items, q);

  return (
    <Screen titleKey="route.symbols">
      <label className="sym-search">
        <LangText as="span" k="symbols.search" />
        <input
          type="search"
          data-testid="search"
          value={q}
          placeholder={t('symbols.search_hint')}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>

      {searching ? (
        hits.length ? (
          <Tiles items={hits} />
        ) : (
          <p data-testid="none">
            <LangText k="symbols.none" />
          </p>
        )
      ) : isCat(cat) ? (
        <>
          <LangText as="h2" k={`symbols.cat.${cat}`} />
          <Tiles items={items.filter((s) => s.category === cat)} />
          <Link to="/symbols" className="big secondary" data-testid="all-cats">
            <Icon name="arrow_back" />
            <span className="big-t">
              <LangText k="symbols.all" />
            </span>
          </Link>
          <Link to={`/symbols/quiz?cat=${cat}`} className="big secondary" data-testid="quiz-cat">
            <Icon name="quiz" />
            <span className="big-t">
              <LangText k="symbols.quiz.title" />
            </span>
          </Link>
          <Link to={`/symbols/quiz?find=${cat}`} className="big secondary" data-testid="find-cat">
            <Icon name="search" />
            <span className="big-t">
              <LangText k="symbols.find.link" />
            </span>
          </Link>
        </>
      ) : (
        <>
          <LangText as="h2" k="symbols.categories" />
          <div className="sym-grid">
            {cats.map((c) => (
              <Link
                key={c.id}
                to={`/symbols?cat=${c.id}`}
                className="sym-tile"
                data-testid={`cat-${c.id}`}
              >
                <Icon name={c.icon} size={56} />
                <LangText as="span" k={`symbols.cat.${c.id}`} className="sym-tn" />
              </Link>
            ))}
          </div>
          <Link to="/symbols/quiz" className="big secondary" data-testid="quiz-me">
            <Icon name="quiz" />
            <span className="big-t">
              <LangText k="symbols.quiz.title" />
            </span>
          </Link>
        </>
      )}
    </Screen>
  );
}
