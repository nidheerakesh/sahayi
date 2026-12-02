import BigButton from '../../components/BigButton';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { activeLangs, useT } from '../../lib/i18n';
import { lessons } from '../../lib/content';
import { useProgress, useSettings } from '../../store';
import { helpMessage, lastLesson, waUrl } from './model';

export default function Feature() {
  const t = useT();
  const st = useSettings();
  const prog = useProgress();
  const phone = st.familyPhone.replace(/\D/g, '');
  const msg = helpMessage(activeLangs(st.lang), lastLesson(prog.lessons, lessons));
  return (
    <Screen titleKey="route.help">
      <LangText as="p" k="help.intro" />
      {phone ? (
        <a
          className="big primary"
          data-testid="ask"
          href={waUrl(phone, msg)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="chat" />
          <span className="big-t">{t('help.ask')}</span>
        </a>
      ) : (
        <>
          <LangText as="p" k="help.nonumber" />
          <BigButton variant="primary" icon="settings" to="/settings">
            <span data-testid="to-settings">{t('help.settings')}</span>
          </BigButton>
        </>
      )}
      <BigButton icon="screen_share" to="/lesson/l2-whatsapp-share-screen">
        <span data-testid="share">{t('help.share')}</span>
      </BigButton>
    </Screen>
  );
}
