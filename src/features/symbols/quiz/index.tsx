import { useSearchParams } from 'react-router-dom';
import { isCat } from '../model';
import Find from './Find';
import Play from './Play';

export default function Quiz() {
  const [sp] = useSearchParams();
  const find = sp.get('find');
  if (isCat(find)) return <Find cat={find} />;
  return <Play cat={sp.get('cat')} />;
}
