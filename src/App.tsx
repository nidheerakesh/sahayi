import { useEffect } from 'react';
import { HashRouter, useRoutes } from 'react-router-dom';
import { routes } from './routes';
import { useStore } from './store';
import Pwa from './features/pwa';
import { FamilySync } from './features/family/sync';

function Routes() {
  return useRoutes(routes);
}

export default function App() {
  const { lang, scale, contrast } = useStore((s) => s.settings);
  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty('--scale', String(scale));
    r.classList.toggle('contrast', contrast);
    r.lang = lang === 'en' ? 'en' : 'ml';
  }, [lang, scale, contrast]);
  return (
    <HashRouter>
      <Routes />
      <Pwa />
      <FamilySync />
    </HashRouter>
  );
}
