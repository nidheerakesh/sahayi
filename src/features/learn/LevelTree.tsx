import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import { useT } from '../../lib/i18n';
import { isLessonDone, isLessonUnlocked, isLevelUnlocked } from '../../lib/unlock';
import type { Lesson } from '../../types/content';
import type { Progress } from '../../store/progress';

type Props = { lessons: Lesson[]; progress: Progress['lessons'] };

type TileProps = { lesson: Lesson; lessons: Lesson[]; progress: Progress['lessons'] };

function Tile({ lesson, lessons, progress }: TileProps) {
  const open = isLessonUnlocked(lessons, progress, lesson);
  const done = isLessonDone(progress, lesson.id);
  const body = (
    <>
      <Icon name={lesson.icon} size={36} />
      <span className="tile-b">
        <LangText as="span" text={lesson.title} className="tile-t" />
        {done ? (
          <span className="tile-s ok">
            <Icon name="check_circle" />
            <LangText k="learn.done" />
          </span>
        ) : null}
        {open ? null : (
          <>
            <span className="tile-s">
              <Icon name="lock" />
              <LangText k="learn.locked" />
            </span>
            <LangText as="span" k="learn.locked.hint" className="tile-h" />
          </>
        )}
      </span>
    </>
  );
  if (open) {
    return (
      <Link to={`/lesson/${lesson.id}`} className="tile" data-testid={`lesson-${lesson.id}`}>
        {body}
      </Link>
    );
  }
  return (
    <div className="tile locked" data-testid={`lesson-${lesson.id}`}>
      {body}
    </div>
  );
}

export default function LevelTree({ lessons, progress }: Props) {
  const t = useT();
  const levels = Array.from(new Set(lessons.map((l) => l.level))).sort((a, b) => a - b);
  return (
    <>
      {levels.map((lv) => {
        const open = isLevelUnlocked(lessons, progress, lv);
        return (
          <section key={lv} className="lvl" aria-label={t('learn.level', { n: lv })}>
            <LangText as="h2" k="learn.level" vars={{ n: lv }} className="lvl-h" />
            {open ? null : <LangText as="p" k="learn.level.locked" className="tile-h" />}
            <div className="tiles">
              {lessons
                .filter((l) => l.level === lv)
                .map((l) => (
                  <Tile key={l.id} lesson={l} lessons={lessons} progress={progress} />
                ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
