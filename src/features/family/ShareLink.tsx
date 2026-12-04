import { useState } from 'react';
import Icon from '../../components/Icon';
import LangText from '../../components/LangText';
import { familyLink } from './device';

export default function ShareLink() {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = familyLink();
    try {
      if (navigator.share) {
        await navigator.share({ url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      return;
    }
  };

  return (
    <>
      <button type="button" className="big secondary" onClick={() => void share()} data-testid="family-link">
        <Icon name="share" />
        <LangText k="family.link.share" />
      </button>
      <p className="stg-hint" role="status">
        {copied ? <LangText k="family.link.copied" /> : null}
      </p>
      <LangText as="p" className="stg-hint" k="family.link.hint" />
    </>
  );
}
