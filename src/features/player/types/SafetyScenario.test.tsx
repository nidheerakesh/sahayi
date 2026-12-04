import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { Lesson } from '../../../types/content';
import { defaultProgress, defaultSettings, useStore } from '../../../store';
import SafetyScenario from './SafetyScenario';

const lesson = {
  id: 's1',
  level: 2,
  module: 'messages',
  order: 1,
  type: 'safety-scenario',
  title: { ml: 'സുരക്ഷ', en: 'Fake warning text' },
  summary: { ml: 's', en: 's' },
  icon: 'shield',
  rule: { ml: 'സന്ദേശത്തിലെ ലിങ്ക് തൊടരുത്.', en: 'Never tap a link in a message that rushes you.' },
  scenario: {
    kind: 'sms',
    from: { ml: 'അജ്ഞാത നമ്പർ', en: 'Unknown number' },
    message: { ml: 'ഇന്ന് അക്കൗണ്ട് തടയും. ഈ ലിങ്ക് തൊടുക.', en: 'Your account will be blocked today. Tap this link.' },
    choices: [
      { text: { ml: 'ലിങ്ക് തൊടുക', en: 'Tap the link' }, correct: false, feedback: { ml: 'തൊടരുത്.', en: 'Do not tap it.' } },
      {
        text: { ml: 'വീട്ടുകാരെ വിളിക്കുക', en: 'Call family first' },
        correct: true,
        feedback: { ml: 'ശരി. വീട്ടുകാരോട് ചോദിക്കുക.', en: 'Good. Ask family first.' },
      },
      { text: { ml: 'പേര് മറുപടി നൽകുക', en: 'Reply with your name' }, correct: false, feedback: { ml: 'വേണ്ട.', en: 'No need.' } },
    ],
  },
} as Lesson;

const renderScenario = () =>
  render(
    <MemoryRouter>
      <SafetyScenario lesson={lesson} sc={lesson.scenario!} />
    </MemoryRouter>,
  );

describe('SafetyScenario', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' }, progress: defaultProgress });
  });
  afterEach(cleanup);

  it('shows the message card with three choices and no continue yet', () => {
    renderScenario();
    expect(screen.getByTestId('scenario').textContent).toContain('Your account will be blocked today.');
    expect(screen.getByText('Text message')).toBeInTheDocument();
    expect(screen.getByTestId('choice-0')).toBeInTheDocument();
    expect(screen.getByTestId('choice-2')).toBeInTheDocument();
    expect(screen.queryByTestId('feedback')).not.toBeInTheDocument();
    expect(screen.queryByTestId('next')).not.toBeInTheDocument();
  });

  it('can be skipped before a choice is made', () => {
    renderScenario();
    fireEvent.click(screen.getByTestId('skip'));
    expect(useStore.getState().progress.lessons[lesson.id].done).toBe(true);
  });

  it('hides skip once a choice is made', () => {
    renderScenario();
    fireEvent.click(screen.getByText('Tap the link'));
    expect(screen.queryByTestId('skip')).not.toBeInTheDocument();
  });

  it('shows a cross and the feedback for a wrong pick, and lets him choose again', () => {
    renderScenario();
    fireEvent.click(screen.getByText('Tap the link'));
    const fb = screen.getByTestId('feedback');
    expect(fb.textContent).toContain('cancel');
    expect(fb.textContent).toContain('Not safe');
    expect(fb.textContent).toContain('Do not tap it.');
    expect(screen.queryByTestId('next')).not.toBeInTheDocument();
  });

  it('shows a tick for the right pick, then the rule with a shield and completes', () => {
    renderScenario();
    fireEvent.click(screen.getByText('Tap the link'));
    fireEvent.click(screen.getByText('Call family first'));
    expect(screen.getByTestId('feedback').textContent).toContain('check_circle');
    expect(screen.getByTestId('feedback').textContent).toContain('Right');

    fireEvent.click(screen.getByTestId('next'));
    expect(screen.getByRole('img', { name: 'Safety rule' })).toBeInTheDocument();
    expect(screen.getByText('Never tap a link in a message that rushes you.')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('done'));
    const l = useStore.getState().progress.lessons.s1;
    expect(l.done).toBe(true);
    expect(l.stars).toBe(1);
    expect(screen.getByText('Well done.')).toBeInTheDocument();
  });
});
