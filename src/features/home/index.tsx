import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { lessonById, lessons } from '../../lib/content';
import { dailySymbol } from '../../lib/daily';
import { dueReviews } from '../../lib/review';
import { nextLesson } from '../../lib/unlock';
import { useNotice } from '../family/sync';
import { useProgress, useStore } from '../../store';
import './home.css';

const tiles = [
  { name: 'learn', to: '/learn', icon: 'school' },
  { name: 'symbols', to: '/symbols', icon: 'emoji_symbols' },
  { name: 'practice', to: '/practice', icon: 'touch_app' },
  { name: 'cheatsheet', to: '/cheatsheet', icon: 'sticky_note_2' },
  { name: 'safety', to: '/safety', icon: 'shield' },
  { name: 'help', to: '/help', icon: 'support_agent' },
  { name: 'challenges', to: '/challenges', icon: 'military_tech' },
  { name: 'settings', to: '/settings', icon: 'settings' },
];

export default function Home() {
  const progress = useProgress();
  const next = nextLesson(lessons, progress.lessons);
  const review = dueReviews(progress.lessons, Date.now())
    .map((id) => lessonById(id))
    .find((l) => l !== undefined);
  const sym = dailySymbol(new Date());
  const note = useNotice();
  const syncOn = useStore((s) => s.settings.sync);
  const brand = useStore((s) => s.settings.brand);
  const nav = useStore((s) => s.settings.nav);

  return (
    <Screen>
      {next ? (
        <Link to={`/lesson/${next.id}`} className="big primary home-continue" data-testid="continue">
          <Icon name="play_arrow" />
          <span className="big-t">
            <LangText k="home.continue" />
            <LangText text={next.title} />
          </span>
        </Link>
      ) : (
        <Link to="/practice" className="big primary home-continue" data-testid="continue">
          <Icon name="touch_app" />
          <span className="big-t">
            <LangText k="home.practice" />
          </span>
        </Link>
      )}
      {review ? (
        <Link to={`/lesson/${review.id}`} className="big secondary" data-testid="review-due">
          <Icon name="refresh" />
          <span className="big-t">
            <LangText k="home.refresh" />
            <LangText text={review.title} />
          </span>
        </Link>
      ) : null}
      {syncOn && note ? (
        <section className="home-card" data-testid="home-notice">
          <Icon name="campaign" size={40} />
          <LangText as="h2" k="home.notice" />
          <LangText as="p" text={{ ml: note.text_ml, en: note.text_en }} />
        </section>
      ) : null}
      {brand === '' || nav === '' ? (
        <section className="home-card" data-testid="home-phone">
          <Icon name="smartphone" size={40} />
          <LangText as="h2" k="home.phone.title" />
          <LangText as="p" k="home.phone.text" />
          <Link to="/phone" className="big secondary" data-testid="phone-setup">
            <LangText k="home.phone.btn" />
          </Link>
        </section>
      ) : null}
      <div className="home-tiles">
        {tiles.map((x) => (
          <Link key={x.name} to={x.to} className="big secondary home-tile" data-testid={`tile-${x.name}`}>
            <Icon name={x.icon} size={40} />
            <LangText k={`home.tile.${x.name}`} />
          </Link>
        ))}
      </div>
      <section className="home-card" data-testid="daily-symbol">
        <Icon name={sym.icon} size={48} />
        <LangText as="h2" k="home.daily" />
        <LangText as="p" className="home-card-name" text={sym.name} />
        <LangText as="p" text={sym.meaning} />
        <Link to={`/symbols/${sym.id}`} className="big secondary">
          <LangText k="home.daily.more" />
        </Link>
      </section>
      <LangText as="p" className="home-reassure" k="home.reassure" />
    </Screen>
  );
}
