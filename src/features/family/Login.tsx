import { useState } from 'react';
import type { FormEvent } from 'react';
import LangText from '../../components/LangText';
import { login, setToken } from './admin';

type Props = { onIn: (t: string) => void };

export default function Login({ onIn }: Props) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [bad, setBad] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setBad(false);
    login(email.trim(), pw)
      .then((tk) => {
        setPw('');
        setToken(tk);
        onIn(tk);
      })
      .catch(() => setBad(true))
      .finally(() => setBusy(false));
  };

  return (
    <form className="fam-sec" onSubmit={submit} data-testid="family-login">
      <LangText as="h2" k="family.admin.login.title" />
      <LangText as="p" className="fam-note" k="family.admin.login.note" />
      <label className="fam-field">
        <LangText as="span" k="family.admin.login.email" />
        <input
          className="fam-in"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          data-testid="family-email"
        />
      </label>
      <label className="fam-field">
        <LangText as="span" k="family.admin.login.password" />
        <input
          className="fam-in"
          type="password"
          autoComplete="current-password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          required
          data-testid="family-password"
        />
      </label>
      {bad ? <LangText as="p" className="fam-err" k="family.admin.login.error" /> : null}
      <button type="submit" className="big primary" disabled={busy} data-testid="family-signin">
        <LangText k="family.admin.login.submit" />
      </button>
    </form>
  );
}
