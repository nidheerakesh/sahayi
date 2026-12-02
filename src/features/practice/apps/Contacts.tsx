import Icon from '../../../components/Icon';
import { useT } from '../../../lib/i18n';
import { useSim } from '../sim';
import Tap from '../Tap';

export default function Contacts() {
  const t = useT();
  const { st, go } = useSim();
  return (
    <>
      <h2 className="sim-title">{t('practice.app.contacts')}</h2>
      <ul className="sim-list">
        {st.contacts.map((c) => (
          <li key={c.id} className="sim-row">
            <span className="sim-strong">{t(c.nameKey)}</span>
            <span>{c.number}</span>
          </li>
        ))}
      </ul>
      <Tap id="contact-add" className="sim-btn primary" onClick={() => go('contact-form')}>
        <Icon name="person_add" size={28} />
        <span>{t('practice.contacts.add')}</span>
      </Tap>
    </>
  );
}
