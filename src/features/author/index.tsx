import { useState } from 'react';
import Screen from '../../components/Screen';
import ExportPanel from './ExportPanel';
import ImportPanel from './ImportPanel';
import MetaForm from './MetaForm';
import StepsEditor from './StepsEditor';
import { emptyDraft } from './model';
import type { Draft, StepDraft } from './model';
import './author.css';

export default function Feature() {
  const [d, setD] = useState<Draft>(emptyDraft);
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const setSteps = (steps: StepDraft[]) => set({ steps });
  return (
    <Screen titleKey="route.author">
      <div data-testid="author">
        <MetaForm d={d} set={set} />
        <StepsEditor id={d.id} steps={d.steps} setSteps={setSteps} />
        <ExportPanel d={d} />
        <ImportPanel onLoad={setD} />
      </div>
    </Screen>
  );
}
