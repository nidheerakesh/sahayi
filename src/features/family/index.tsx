import { useEffect, useState } from 'react';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import Dashboard from './Dashboard';
import Login from './Login';
import { getToken, load, setToken } from './admin';
import type { Data } from './admin';
import { configured } from './sync';
import './family.css';

const setupLink = 'https://github.com/nidheerakesh/sahayi/blob/main/supabase/README.md';

export default function Feature() {
  const on = configured();
  const [token, setTok] = useState<string | null>(() => getToken());
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState(false);
  const [ver, setVer] = useState(0);

  const signOut = () => {
    setToken(null);
    setTok(null);
    setData(null);
    setErr(false);
  };

  useEffect(() => {
    if (!token || !on) return;
    setErr(false);
    load(token)
      .then(setData)
      .catch((e: Error) => {
        if (e.message === '401') {
          setToken(null);
          setTok(null);
          setData(null);
        } else {
          setErr(true);
        }
      });
  }, [token, on, ver]);

  const reload = () => setVer((v) => v + 1);

  let body;
  if (!on) {
    body = (
      <section className="fam-sec">
        <LangText as="h2" k="family.admin.setup.title" />
        <LangText as="p" k="family.admin.setup.body" />
        <a href={setupLink} target="_blank" rel="noopener noreferrer" className="big secondary">
          supabase/README.md
        </a>
      </section>
    );
  } else if (!token) {
    body = <Login onIn={setTok} />;
  } else if (data) {
    body = <Dashboard data={data} token={token} reload={reload} signOut={signOut} />;
  } else if (err) {
    body = (
      <section className="fam-sec">
        <LangText as="p" k="family.admin.error" />
        <button type="button" className="big primary" onClick={reload}>
          <LangText k="family.admin.refresh" />
        </button>
        <button type="button" className="big secondary" onClick={signOut}>
          <LangText k="family.admin.signout" />
        </button>
      </section>
    );
  } else {
    body = <LangText as="p" k="family.admin.loading" />;
  }

  return <Screen titleKey="route.family">{body}</Screen>;
}
