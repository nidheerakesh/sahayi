import { useState } from 'react';
import type { FormEvent } from 'react';
import LangText from '../../components/LangText';
import { addCode, parseCode } from './admin';

type Props = { onAdd: (codes: string[]) => void };

export default function Pair({ onAdd }: Props) {
  const [val, setVal] = useState('');
  const [bad, setBad] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const c = parseCode(val);
    setBad(!c);
    if (!c) return;
    setVal('');
    onAdd(addCode(c));
  };

  return (
    <form className="fam-sec" onSubmit={submit} data-testid="family-pair">
      <LangText as="h2" k="family.admin.pair.title" />
      <LangText as="p" k="family.admin.pair.body" />
      <label className="fam-field">
        <LangText as="span" k="family.admin.pair.code" />
        <input
          className="fam-in"
          type="text"
          autoComplete="off"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          required
          data-testid="family-code"
        />
      </label>
      {bad ? <LangText as="p" className="fam-err" k="family.admin.pair.error" /> : null}
      <button type="submit" className="big primary" data-testid="family-connect">
        <LangText k="family.admin.pair.submit" />
      </button>
    </form>
  );
}
