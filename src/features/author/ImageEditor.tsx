import { useEffect, useId, useState } from 'react';
import type { ChangeEvent, CSSProperties, MouseEvent } from 'react';
import Icon from '../../components/Icon';
import type { Mark } from '../../types/content';
import '../player/player.css';
import { saveUrl } from './io';
import { exts, extOf, imageName, makeMark, toPercent } from './model';
import type { StepDraft } from './model';
import { tx } from './text';

type Props = { id: string; n: number; s: StepDraft; onChange: (p: Partial<StepDraft>) => void };

function Pointer({ m }: { m: Mark }) {
  const pos: CSSProperties = { left: `${m.x}%`, top: `${m.y}%` };
  if (m.kind === 'arrow') {
    return (
      <span className="player-mark arrow" style={pos} aria-hidden="true">
        <Icon name="arrow_downward" size={44} />
      </span>
    );
  }
  return <span className="player-mark circle" style={{ ...pos, width: `${(m.r ?? 8) * 2}%` }} aria-hidden="true" />;
}

export default function ImageEditor({ id, n, s, onChange }: Props) {
  const fid = useId();
  const rid = useId();
  const [kind, setKind] = useState<Mark['kind']>('circle');
  const [r, setR] = useState(8);
  const pu = s.pic?.url;

  useEffect(() => () => {
    if (pu) URL.revokeObjectURL(pu);
  }, [pu]);

  const load = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const ext = extOf(f.name, f.type);
    if (!exts.includes(ext)) return;
    onChange({ pic: { file: f, url: URL.createObjectURL(f), ext } });
  };

  const place = (e: MouseEvent<HTMLImageElement>) => {
    const p = toPercent(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
    onChange({ mark: makeMark(kind, p, r) });
  };

  const radius = (v: number) => {
    setR(v);
    if (s.mark?.kind === 'circle') onChange({ mark: { ...s.mark, r: v } });
  };

  const dl = () => {
    if (s.pic) saveUrl(s.pic.url, imageName(id, n, s.pic.ext));
  };

  return (
    <div className="author-tools">
      <div className="author-field">
        <label htmlFor={fid}>{tx('author.img.load')}</label>
        <input
          id={fid}
          type="file"
          accept={exts.map((x) => `.${x}`).join(',')}
          onChange={load}
          data-testid="image-file"
        />
      </div>
      {s.pic ? (
        <div className="author-step">
          <p>{tx('author.img.tap')}</p>
          <div className="player-pic">
            <img
              className="author-canvas"
              src={s.pic.url}
              alt={tx('author.step.n', { n })}
              onClick={place}
              data-testid="canvas"
            />
            {s.mark ? <Pointer m={s.mark} /> : null}
          </div>
          <div className="author-tools">
            <button
              type="button"
              className="author-btn"
              aria-pressed={kind === 'circle'}
              onClick={() => setKind('circle')}
              data-testid="tool-circle"
            >
              <Icon name="radio_button_unchecked" />
              {tx('author.img.circle')}
            </button>
            <button
              type="button"
              className="author-btn"
              aria-pressed={kind === 'arrow'}
              onClick={() => setKind('arrow')}
              data-testid="tool-arrow"
            >
              <Icon name="arrow_downward" />
              {tx('author.img.arrow')}
            </button>
            <button
              type="button"
              className="author-btn"
              disabled={!s.mark}
              onClick={() => onChange({ mark: undefined })}
              data-testid="mark-clear"
            >
              <Icon name="close" />
              {tx('author.img.clear')}
            </button>
          </div>
          {kind === 'circle' ? (
            <div className="author-field">
              <label htmlFor={rid}>{`${tx('author.img.radius')}: ${r}`}</label>
              <input
                id={rid}
                type="range"
                min={2}
                max={30}
                step={1}
                value={r}
                onChange={(e) => radius(Number(e.target.value))}
                data-testid="radius"
              />
            </div>
          ) : null}
        </div>
      ) : (
        <p>{s.image ? tx('author.img.kept', { path: s.image }) : tx('author.img.none')}</p>
      )}
      <button type="button" className="author-btn" disabled={!s.pic} onClick={dl} data-testid="image-download">
        <Icon name="download" />
        {tx('author.img.download')}
      </button>
    </div>
  );
}
