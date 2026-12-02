import { useState } from 'react';
import BigButton from '../../components/BigButton';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { activeLangs, lookup, useT } from '../../lib/i18n';
import { useSettings } from '../../store';
import type { T } from '../../types/content';
import { isDefault, mergeNotes, useCheat } from './store';
import './cheatsheet.css';

const blank: T = { ml: '', en: '' };

export default function Feature() {
  const t = useT();
  const st = useSettings();
  const { over, custom, save, reset, add } = useCheat();
  const [id, setId] = useState<string>();
  const [edit, setEdit] = useState(false);
  const [title, setTitle] = useState<T>(blank);
  const [body, setBody] = useState<T>(blank);
  const act = activeLangs(st.lang);
  const notes = mergeNotes(over, custom);
  const note = notes.find((n) => n.id === id);
  const isNew = id === 'new';

  const open = (n: string) => {
    setId(n);
    setEdit(false);
  };
  const startEdit = () => {
    setTitle(note ? note.title : blank);
    setBody(note ? note.body : blank);
    setEdit(true);
  };
  const startNew = () => {
    setTitle(blank);
    setBody(blank);
    setId('new');
    setEdit(true);
  };
  const fixed = (x: T): T => ({
    ml: x.ml.trim() || lookup('ml', 'cheat.untitled'),
    en: x.en.trim() || lookup('en', 'cheat.untitled'),
  });
  const onSave = () => {
    if (isNew) {
      open(add(fixed(title), body));
      return;
    }
    if (!note) return;
    save(note.id, isDefault(note.id) ? title : fixed(title), body);
    setEdit(false);
  };
  const onReset = () => {
    if (!note) return;
    reset(note.id);
    setEdit(false);
  };
  const onCancel = () => {
    if (isNew) setId(undefined);
    setEdit(false);
  };

  if (edit && (note || isNew)) {
    return (
      <Screen titleKey={isNew ? 'cheat.new' : undefined} title={isNew ? undefined : note?.title}>
        {act.map((l) => (
          <div key={l} className="cs-field" lang={l}>
            <label htmlFor={`cs-t-${l}`}>{lookup(l, 'cheat.title_label')}</label>
            <input
              id={`cs-t-${l}`}
              className="cs-input"
              data-testid={`title-${l}`}
              value={title[l]}
              onChange={(e) => setTitle({ ...title, [l]: e.target.value })}
            />
            <label htmlFor={`cs-b-${l}`}>{lookup(l, 'cheat.body_label')}</label>
            <textarea
              id={`cs-b-${l}`}
              className="cs-area"
              data-testid={`body-${l}`}
              value={body[l]}
              onChange={(e) => setBody({ ...body, [l]: e.target.value })}
            />
          </div>
        ))}
        <BigButton variant="primary" icon="save" onClick={onSave}>
          <span data-testid="save">{t('cheat.save')}</span>
        </BigButton>
        {note && isDefault(note.id) && over[note.id] ? (
          <BigButton icon="restart_alt" onClick={onReset}>
            <span data-testid="reset">{t('cheat.reset')}</span>
          </BigButton>
        ) : null}
        <BigButton icon="close" onClick={onCancel}>
          {t('cheat.cancel')}
        </BigButton>
      </Screen>
    );
  }

  if (note) {
    const empty = act.every((l) => !note.body[l].trim());
    return (
      <Screen title={note.title}>
        {empty ? <LangText as="p" k="cheat.empty" /> : <LangText as="p" className="cs-body" text={note.body} />}
        <BigButton variant="primary" icon="edit" onClick={startEdit}>
          <span data-testid="edit">{t('cheat.edit')}</span>
        </BigButton>
        <BigButton icon="list" onClick={() => setId(undefined)}>
          {t('cheat.all')}
        </BigButton>
      </Screen>
    );
  }

  return (
    <Screen titleKey="route.cheatsheet">
      <LangText as="p" k="cheat.hint" />
      <div className="cs-list">
        {notes.map((n) => (
          <button key={n.id} type="button" className="cs-card" data-testid={`note-${n.id}`} onClick={() => open(n.id)}>
            <LangText text={n.title} />
          </button>
        ))}
      </div>
      <BigButton variant="primary" icon="add" onClick={startNew}>
        <span data-testid="new">{t('cheat.new')}</span>
      </BigButton>
    </Screen>
  );
}
