import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ envKeys: { anthropic: false, google: true } }),
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('provider localStorage 영속성', () => {
  it('localStorage에 저장된 provider로 초기화된다', async () => {
    localStorage.setItem('rcg_provider', 'anthropic');

    render(<App />);

    await waitFor(() => {
      const select = screen.getByLabelText<HTMLSelectElement>('Provider');
      expect(select.value).toBe('anthropic');
    });
  });

  it('provider 변경 시 localStorage에 저장한다', async () => {
    render(<App />);

    const select = screen.getByLabelText('Provider');
    fireEvent.change(select, { target: { value: 'anthropic' } });

    expect(localStorage.getItem('rcg_provider')).toBe('anthropic');
  });

  it('provider 변경 시 apiKey가 초기화된다', async () => {
    render(<App />);

    const apiKeyInput = screen.getByLabelText<HTMLInputElement>(/API Key/i);
    fireEvent.change(apiKeyInput, { target: { value: 'sk-ant-test' } });

    const select = screen.getByLabelText('Provider');
    fireEvent.change(select, { target: { value: 'anthropic' } });

    expect(apiKeyInput.value).toBe('');
  });

  it('기본값은 google이다 (localStorage 없을 때)', async () => {
    render(<App />);

    await waitFor(() => {
      const select = screen.getByLabelText<HTMLSelectElement>('Provider');
      expect(select.value).toBe('google');
    });
  });
});
