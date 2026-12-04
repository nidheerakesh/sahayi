import { lazy, Suspense } from 'react';
import type { RouteObject } from 'react-router-dom';
import Home from './features/home';
import Learn from './features/learn';
import Player from './features/player';
import Symbols from './features/symbols';
import Practice from './features/practice';
import Cheatsheet from './features/cheatsheet';
import Safety from './features/safety';
import Help from './features/help';
import Settings from './features/settings';
import Phone from './features/phone';
import Challenges from './features/challenges';
import Family from './features/family';

const Author = import.meta.env.DEV ? lazy(() => import('./features/author')) : null;

export const routes: RouteObject[] = [
  { path: '/', element: <Home /> },
  { path: '/learn', element: <Learn /> },
  { path: '/lesson/:id', element: <Player /> },
  { path: '/symbols', element: <Symbols /> },
  { path: '/symbols/quiz', element: <Symbols /> },
  { path: '/symbols/:id', element: <Symbols /> },
  { path: '/practice', element: <Practice /> },
  { path: '/practice/:drillId', element: <Practice /> },
  { path: '/cheatsheet', element: <Cheatsheet /> },
  { path: '/safety', element: <Safety /> },
  { path: '/help', element: <Help /> },
  { path: '/settings', element: <Settings /> },
  { path: '/phone', element: <Phone /> },
  { path: '/certificate/:level', element: <Challenges /> },
  { path: '/challenges', element: <Challenges /> },
  { path: '/family', element: <Family /> },
  ...(Author ? [{ path: '/author', element: <Suspense><Author /></Suspense> }] : []),
  { path: '*', element: <Home /> },
];
