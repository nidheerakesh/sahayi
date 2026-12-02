import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Feature from './index';
import { defaultNotes, useCheat } from './store';
import { defaultSettings, useStore } from '../../store';

const go = () =>
  render(
    <MemoryRouter>
      <Feature />
    </MemoryRouter>,
  );

beforeEach(() => {
  useCheat.setState({ over: {}, custom: [] });
  useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
});

afterEach(cleanup);

describe('cheat sheet', () => {
  it('lists the default notes', () => {
    go();
    defaultNotes.forEach((n) => expect(screen.getByTestId(`note-${n.id}`)).toBeInTheDocument());
  });

  it('opens a note big and shows its body', () => {
    go();
    fireEvent.click(screen.getByTestId('note-flashlight'));
    expect(screen.getByText(/Tap the "Flashlight" button/)).toBeInTheDocument();
  });

  it('edits and saves an override for the current language', () => {
    go();
    fireEvent.click(screen.getByTestId('note-family-numbers'));
    fireEvent.click(screen.getByTestId('edit'));
    const area = screen.getByTestId('body-en') as HTMLTextAreaElement;
    expect(area.value).toBe('');
    fireEvent.change(area, { target: { value: 'Son: 111' } });
    fireEvent.click(screen.getByTestId('save'));
    expect(useCheat.getState().over['family-numbers'].body.en).toBe('Son: 111');
    expect(screen.getByText('Son: 111')).toBeInTheDocument();
  });

  it('resets a note to the original', () => {
    go();
    fireEvent.click(screen.getByTestId('note-flashlight'));
    fireEvent.click(screen.getByTestId('edit'));
    fireEvent.change(screen.getByTestId('body-en'), { target: { value: 'changed' } });
    fireEvent.click(screen.getByTestId('save'));
    expect(useCheat.getState().over.flashlight).toBeDefined();
    fireEvent.click(screen.getByTestId('edit'));
    fireEvent.click(screen.getByTestId('reset'));
    expect(useCheat.getState().over.flashlight).toBeUndefined();
    expect(screen.getByText(/Tap the "Flashlight" button/)).toBeInTheDocument();
  });

  it('adds a new note', () => {
    go();
    fireEvent.click(screen.getByTestId('new'));
    fireEvent.change(screen.getByTestId('title-en'), { target: { value: 'Doctor' } });
    fireEvent.change(screen.getByTestId('body-en'), { target: { value: 'Dr Rao 222' } });
    fireEvent.click(screen.getByTestId('save'));
    const c = useCheat.getState().custom;
    expect(c).toHaveLength(1);
    expect(c[0].title.en).toBe('Doctor');
    expect(c[0].body.en).toBe('Dr Rao 222');
  });
});
