import { useParams } from 'react-router-dom';
import LangText from '../../components/LangText';
import Screen from '../../components/Screen';
import { symbolById, symbols } from '../../lib/content';
import Detail from './Detail';
import List from './List';

export default function Feature() {
  const { id } = useParams();
  if (!id) return <List items={symbols} />;
  const s = symbolById(id);
  if (!s) {
    return (
      <Screen titleKey="route.symbols">
        <LangText as="p" k="symbols.missing" />
      </Screen>
    );
  }
  return <Detail s={s} />;
}
