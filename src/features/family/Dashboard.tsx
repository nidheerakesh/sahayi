import { useState } from 'react';
import type { FormEvent } from 'react';
import LangText from '../../components/LangText';
import { lessonById } from '../../lib/content';
import { useT } from '../../lib/i18n';
import { confirm, deviceLevels, devicesOf, postNotice, stuck } from './admin';
import type { Data } from './admin';

type Props = {
  data: Data;
  token: string;
  reload: () => void;
  signOut: () => void;
};

function Name({ id }: { id: string }) {
  const l = lessonById(id);
  return l ? <LangText as="p" text={l.title} /> : <p>{id}</p>;
}

export default function Dashboard({ data, token, reload, signOut }: Props) {
  const t = useT();
  const [ml, setMl] = useState('');
  const [en, setEn] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const devs = devicesOf(data.progress);
  const st = stuck(data.progress);

  const doConfirm = (device: string, id: string) => {
    setNote('');
    confirm(token, device, id)
      .then(reload)
      .catch(() => setNote(t('family.admin.error')));
  };

  const post = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ml.trim() || !en.trim()) {
      setNote(t('family.admin.notice.missing'));
      return;
    }
    setBusy(true);
    setNote('');
    postNotice(token, ml.trim(), en.trim())
      .then(() => {
        setMl('');
        setEn('');
        setNote(t('family.admin.notice.posted'));
      })
      .catch(() => setNote(t('family.admin.notice.failed')))
      .finally(() => setBusy(false));
  };

  return (
    <div className="fam-sec">
      <section className="fam-sec">
        <LangText as="h2" k="family.admin.devices" />
        {devs.length === 0 ? <LangText as="p" k="family.admin.noDevices" /> : null}
        {devs.map((d) => (
          <div className="fam-card" key={d} data-testid="family-device">
            <strong>{t('family.admin.device', { id: d.slice(0, 8) })}</strong>
            {deviceLevels(data.progress, d).map((x) => (
              <div key={x.level}>
                <p>{t('family.admin.level', { n: x.level })}</p>
                <progress
                  className="fam-bar"
                  max={Math.max(x.total, 1)}
                  value={x.done}
                  aria-label={t('family.admin.levelDone', { done: x.done, total: x.total })}
                />
                <p>{t('family.admin.levelDone', { done: x.done, total: x.total })}</p>
              </div>
            ))}
          </div>
        ))}
      </section>

      <section className="fam-sec">
        <LangText as="h2" k="family.admin.stuck" />
        {st.length === 0 ? <LangText as="p" k="family.admin.stuck.none" /> : null}
        {st.map((r) => (
          <div className="fam-card" key={`${r.device}-${r.lesson_id}`} data-testid="family-stuck">
            <Name id={r.lesson_id} />
            <p>{t('family.admin.device', { id: r.device.slice(0, 8) })}</p>
            <p>{t('family.admin.stuck.item', { n: r.opened })}</p>
          </div>
        ))}
      </section>

      <section className="fam-sec">
        <LangText as="h2" k="family.admin.challenges" />
        {data.challenges.length === 0 ? <LangText as="p" k="family.admin.challenge.none" /> : null}
        {data.challenges.map((c) => (
          <div className="fam-card" key={`${c.device}-${c.challenge_id}`} data-testid="family-challenge">
            <Name id={c.challenge_id} />
            <p>
              {c.confirmed ? t('family.admin.challenge.confirmed') : t('family.admin.challenge.wait')}
            </p>
            {c.confirmed ? null : (
              <button
                type="button"
                className="big secondary"
                onClick={() => doConfirm(c.device, c.challenge_id)}
                data-testid="family-confirm"
              >
                {t('family.admin.challenge.confirm')}
              </button>
            )}
          </div>
        ))}
      </section>

      <form className="fam-sec" onSubmit={post} data-testid="family-notice">
        <LangText as="h2" k="family.admin.notice" />
        <label className="fam-field">
          <LangText as="span" k="family.admin.notice.ml" />
          <input className="fam-in" type="text" value={ml} onChange={(e) => setMl(e.target.value)} data-testid="notice-ml" />
        </label>
        <label className="fam-field">
          <LangText as="span" k="family.admin.notice.en" />
          <input className="fam-in" type="text" value={en} onChange={(e) => setEn(e.target.value)} data-testid="notice-en" />
        </label>
        <button type="submit" className="big primary" disabled={busy} data-testid="notice-post">
          <LangText k="family.admin.notice.post" />
        </button>
      </form>

      {note ? (
        <p className="fam-note" role="status">
          {note}
        </p>
      ) : null}

      <div className="fam-sec">
        <button type="button" className="big secondary" onClick={reload}>
          <LangText k="family.admin.refresh" />
        </button>
        <button type="button" className="big secondary" onClick={signOut} data-testid="family-signout">
          <LangText k="family.admin.signout" />
        </button>
      </div>
    </div>
  );
}
