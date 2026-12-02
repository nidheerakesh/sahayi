import { useState } from 'react';
import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import Tap from '../Tap';

const names = [
  { id: 'preset-name-amma', key: 'practice.name.amma' },
  { id: 'preset-name-ravi', key: 'practice.name.ravi' },
];

const numbers = [
  { id: 'preset-number-1', value: '98765 43210' },
  { id: 'preset-number-2', value: '99470 00011' },
];

export default function ContactForm() {
  const t = useT();
  const { st, setSt, back } = useSim();
  const [nm, setNm] = useState<string | null>(null);
  const [num, setNum] = useState<string | null>(null);
  const name = names.find((x) => x.id === nm);
  const number = numbers.find((x) => x.id === num);

  const save = () => {
    if (!name || !number) return;
    setSt({ contacts: [...st.contacts, { id: `${name.id}-${number.id}`, nameKey: name.key, number: number.value }] });
    back();
  };

  return (
    <>
      <h2 className="sim-title">{t('practice.contacts.new')}</h2>
      <div className="sim-field">
        <span className="sim-label">{t('practice.contacts.name')}</span>
        <span className="sim-value">{name ? t(name.key) : t('practice.contacts.pickName')}</span>
      </div>
      <div className="sim-chips">
        {names.map((x) => (
          <Tap key={x.id} id={x.id} className={`sim-chip ${nm === x.id ? 'on' : ''}`} onClick={() => setNm(x.id)}>
            {nm === x.id ? <Icon name="check" size={20} /> : null}
            <span>{t(x.key)}</span>
          </Tap>
        ))}
      </div>
      <div className="sim-field">
        <span className="sim-label">{t('practice.contacts.number')}</span>
        <span className="sim-value">{number ? number.value : t('practice.contacts.pickNumber')}</span>
      </div>
      <div className="sim-chips">
        {numbers.map((x) => (
          <Tap key={x.id} id={x.id} className={`sim-chip ${num === x.id ? 'on' : ''}`} onClick={() => setNum(x.id)}>
            {num === x.id ? <Icon name="check" size={20} /> : null}
            <span>{x.value}</span>
          </Tap>
        ))}
      </div>
      <Tap id="contact-save" className="sim-btn primary" disabled={!name || !number} onClick={save}>
        <span>{t('practice.save')}</span>
      </Tap>
      <Tap id="contact-cancel" className="sim-btn" onClick={back}>
        <span>{t('practice.cancel')}</span>
      </Tap>
    </>
  );
}
