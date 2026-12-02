import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { defaultSettings, useStore } from '../../../store';
import Frame from '../Frame';
import { isTarget, targets } from '../targets';

const sims = (c: HTMLElement) => [...c.querySelectorAll('[data-sim]')].map((e) => e.getAttribute('data-sim') ?? '');
const el = (c: HTMLElement, id: string) => c.querySelector(`[data-sim="${id}"]`) as HTMLElement;

describe('mock apps', () => {
  beforeEach(() => {
    useStore.setState({ settings: { ...defaultSettings, lang: 'en' } });
  });

  afterEach(cleanup);

  describe('documented targets', () => {
    it('every id in targets.ts renders on its screen', () => {
      for (const id of Object.keys(targets)) {
        const { container, unmount } = render(<Frame start="home" hl={id} onTap={() => {}} />);
        expect(el(container, id), id).toHaveClass('sim-hl');
        unmount();
      }
    });
  });

  describe('home', () => {
    it('shows seven app tiles, all known sim targets', () => {
      const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
      const ids = sims(container);
      for (const app of ['phone', 'contacts', 'messages', 'chat', 'camera', 'settings', 'pay']) {
        expect(ids).toContain(`app-${app}`);
      }
      expect(ids.every(isTarget)).toBe(true);
    });

    it('reports a tile tap', () => {
      const onTap = vi.fn();
      const { container } = render(<Frame start="home" hl={null} onTap={onTap} />);
      fireEvent.click(el(container, 'app-phone'));
      expect(onTap).toHaveBeenCalledWith('app-phone');
    });

    it('shows the app names as labels', () => {
      render(<Frame start="home" hl={null} onTap={() => {}} />);
      expect(screen.getByText('Settings')).toBeInTheDocument();
    });
  });

  describe('messages', () => {
    it('lists both threads as sim targets', () => {
      const { container } = render(<Frame start="messages" hl={null} onTap={() => {}} />);
      expect(sims(container)).toEqual(expect.arrayContaining(['thread-amma', 'thread-ravi']));
      expect(screen.getByText('Did you reach home?')).toBeInTheDocument();
    });
  });

  describe('settings', () => {
    it('flips Wi-Fi on and off and shows the state in words', () => {
      const { container } = render(<Frame start="settings" hl={null} onTap={() => {}} />);
      expect(el(container, 'toggle-wifi')).toHaveTextContent('Off');
      fireEvent.click(el(container, 'toggle-wifi'));
      expect(el(container, 'toggle-wifi')).toHaveTextContent('On');
      expect(el(container, 'toggle-bluetooth')).toHaveTextContent('Off');
    });

    it('lists Wi-Fi, Bluetooth and Airplane mode as sim targets', () => {
      const { container } = render(<Frame start="settings" hl={null} onTap={() => {}} />);
      expect(sims(container)).toEqual(expect.arrayContaining(['toggle-wifi', 'toggle-bluetooth', 'toggle-airplane']));
    });
  });

  describe('pay', () => {
    it('keeps the balance hidden until tapped and never asks for a PIN', () => {
      const { container } = render(<Frame start="pay" hl={null} onTap={() => {}} />);
      expect(screen.getByText('Hidden')).toBeInTheDocument();
      expect(screen.getByText('Never enter your UPI PIN here.')).toBeInTheDocument();
      fireEvent.click(el(container, 'pay-eye'));
      expect(screen.getByText('Rs 2,450')).toBeInTheDocument();
      expect(container.querySelectorAll('input')).toHaveLength(0);
    });

    it('pay contact asks for a fixed Rs 1 and only confirms in practice', () => {
      const { container } = render(<Frame start="pay" hl={null} onTap={() => {}} />);
      fireEvent.click(el(container, 'pay-contact'));
      expect(screen.getByText('Pay Rs 1 to Amma?')).toBeInTheDocument();
      fireEvent.click(el(container, 'pay-confirm'));
      expect(screen.getByText('Practice only. No money moved.')).toBeInTheDocument();
    });
  });

  describe('camera', () => {
    it('takes a photo and says nothing is saved', () => {
      const { container } = render(<Frame start="camera" hl={null} onTap={() => {}} />);
      expect(screen.queryByText(/Photo taken/)).toBeNull();
      fireEvent.click(el(container, 'shutter'));
      expect(screen.getByText('Photo taken. Nothing is saved on your phone.')).toBeInTheDocument();
    });
  });

  describe('chat', () => {
    it('opens the tapped thread and records a voice note on mic taps', () => {
      const { container } = render(<Frame start="messages" hl={null} onTap={() => {}} />);
      fireEvent.click(el(container, 'thread-ravi'));
      expect(screen.getByRole('heading', { name: 'Ravi' })).toBeInTheDocument();
      fireEvent.click(el(container, 'chat-mic'));
      expect(screen.getByText(/Recording/)).toBeInTheDocument();
      fireEvent.click(el(container, 'chat-mic'));
      expect(screen.getByText('Voice note sent.')).toBeInTheDocument();
      expect(screen.queryByText(/Recording/)).toBeNull();
    });

    it('sends the text in the composer', () => {
      const { container } = render(<Frame start="chat" hl={null} onTap={() => {}} />);
      fireEvent.click(el(container, 'chat-send'));
      expect(screen.getByText('Message sent.')).toBeInTheDocument();
    });
  });

  describe('contacts', () => {
    it('adds a contact from preset taps, with no typing', () => {
      const { container } = render(<Frame start="contacts" hl={null} onTap={() => {}} />);
      fireEvent.click(el(container, 'contact-add'));
      expect(el(container, 'contact-save')).toBeDisabled();
      fireEvent.click(el(container, 'preset-name-amma'));
      expect(el(container, 'contact-save')).toBeDisabled();
      fireEvent.click(el(container, 'preset-number-1'));
      expect(el(container, 'contact-save')).not.toBeDisabled();
      fireEvent.click(el(container, 'contact-save'));
      expect(screen.getByText('Amma')).toBeInTheDocument();
      expect(screen.getByText('98765 43210')).toBeInTheDocument();
    });

    it('cancel returns to the list without saving', () => {
      const { container } = render(<Frame start="contacts" hl={null} onTap={() => {}} />);
      fireEvent.click(el(container, 'contact-add'));
      fireEvent.click(el(container, 'contact-cancel'));
      expect(screen.queryByText('Amma')).toBeNull();
      expect(el(container, 'contact-add')).not.toBeNull();
    });
  });

  describe('phone', () => {
    it('opens from the home tile and dials typed digits', () => {
      const { container } = render(<Frame start="home" hl={null} onTap={() => {}} />);
      fireEvent.click(el(container, 'app-phone'));
      fireEvent.click(el(container, 'key-1'));
      fireEvent.click(el(container, 'key-2'));
      fireEvent.click(el(container, 'key-0'));
      expect(screen.getByTestId('dialer-num')).toHaveTextContent('120');
      fireEvent.click(el(container, 'key-delete'));
      expect(screen.getByTestId('dialer-num')).toHaveTextContent('12');
      fireEvent.click(el(container, 'call'));
      expect(screen.getByText('Calling')).toBeInTheDocument();
    });

    it('has every keypad key as a sim target', () => {
      const { container } = render(<Frame start="phone" hl={null} onTap={() => {}} />);
      const ids = sims(container);
      for (let d = 0; d <= 9; d++) expect(ids).toContain(`key-${d}`);
      expect(ids).toContain('call');
      expect(ids.every(isTarget)).toBe(true);
    });
  });
});
