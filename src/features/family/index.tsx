import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import Dashboard from './Dashboard';
import Pair from './Pair';
import { addCode, getCodes, load, parseCode, setCodes } from './admin';
import type { Data } from './admin';
import { configured } from './sync';
import './family.css';

const setupLink = 'https://github.com/nidheerakesh/sahayi/blob/main/supabase/README.md';

export default function Feature() {
  const on = configured();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [codes, setCs] = useState<string[]>(() => getCodes());
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState(false);
  const [ver, setVer] = useState(0);

  const forget = () => {
    setCodes([]);
    setCs([]);
    setData(null);
    setErr(false);
  };

  useEffect(() => {
    const c = parseCode(params.get('code') ?? '');
    if (!c) return;
    setCs(addCode(c));
    nav('/family', { replace: true });
  }, [params, nav]);

  useEffect(() => {
    if (!codes.length || !on) return;
    setErr(false);
    load(codes)
      .then(setData)
      .catch(() => setErr(true));
  }, [codes, on, ver]);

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
  } else if (!codes.length) {
    body = <Pair onAdd={setCs} />;
  } else if (data) {
    body = (
      <>
        <Dashboard data={data} codes={codes} reload={reload} forget={forget} />
        <Pair onAdd={setCs} />
      </>
    );
  } else if (err) {
    body = (
      <section className="fam-sec">
        <LangText as="p" k="family.admin.error" />
        <button type="button" className="big primary" onClick={reload}>
          <LangText k="family.admin.refresh" />
        </button>
        <button type="button" className="big secondary" onClick={forget}>
          <LangText k="family.admin.forget" />
        </button>
      </section>
    );
  } else {
    body = <LangText as="p" k="family.admin.loading" />;
  }

  return <Screen titleKey="route.family">{body}</Screen>;
}
