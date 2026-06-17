import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useComponentGenerator } from './useComponentGenerator';

const STORAGE_KEY = 'rcg_components';

function makeComponent(overrides: Partial<{ id: string; viewport: 'mobile' | 'tablet' | 'desktop' }> = {}) {
  return {
    id: overrides.id ?? 'test-id',
    prompt: '테스트 프롬프트',
    code: 'render(<div />)',
    createdAt: new Date('2025-01-01T00:00:00.000Z'),
    viewport: overrides.viewport ?? 'desktop' as const,
  };
}

beforeEach(() => {
  localStorage.clear();
});

describe('초기화', () => {
  it('localStorage가 비어있으면 빈 배열로 시작한다', () => {
    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components).toEqual([]);
  });

  it('localStorage에 저장된 컴포넌트를 불러온다', () => {
    const stored = [{
      ...makeComponent(),
      createdAt: '2025-01-01T00:00:00.000Z',
    }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components).toHaveLength(1);
    expect(result.current.components[0].id).toBe('test-id');
    expect(result.current.components[0].createdAt).toBeInstanceOf(Date);
  });

  it('viewport 필드가 없는 구버전 데이터는 desktop으로 복원한다', () => {
    const legacy = [{
      id: 'legacy-id',
      prompt: '구버전',
      code: 'render(<div />)',
      createdAt: '2025-01-01T00:00:00.000Z',
      // viewport 필드 없음
    }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy));

    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components[0].viewport).toBe('desktop');
  });

  it('localStorage 데이터가 손상되어 있으면 빈 배열로 시작한다', () => {
    localStorage.setItem(STORAGE_KEY, 'invalid-json{{{');
    const { result } = renderHook(() => useComponentGenerator());
    expect(result.current.components).toEqual([]);
  });
});

describe('updateViewport', () => {
  it('해당 id의 viewport를 변경한다', () => {
    const stored = [
      { ...makeComponent({ id: 'a', viewport: 'desktop' }), createdAt: '2025-01-01T00:00:00.000Z' },
      { ...makeComponent({ id: 'b', viewport: 'desktop' }), createdAt: '2025-01-01T00:00:00.000Z' },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    act(() => { result.current.updateViewport('a', 'mobile'); });

    expect(result.current.components.find(c => c.id === 'a')?.viewport).toBe('mobile');
    expect(result.current.components.find(c => c.id === 'b')?.viewport).toBe('desktop');
  });

  it('viewport 변경이 localStorage에 반영된다', () => {
    const stored = [{ ...makeComponent({ id: 'a' }), createdAt: '2025-01-01T00:00:00.000Z' }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    act(() => { result.current.updateViewport('a', 'tablet'); });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    expect(saved[0].viewport).toBe('tablet');
  });
});

describe('removeComponent', () => {
  it('해당 id의 컴포넌트만 제거한다', () => {
    const stored = [
      { ...makeComponent({ id: 'a' }), createdAt: '2025-01-01T00:00:00.000Z' },
      { ...makeComponent({ id: 'b' }), createdAt: '2025-01-01T00:00:00.000Z' },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    act(() => { result.current.removeComponent('a'); });

    expect(result.current.components).toHaveLength(1);
    expect(result.current.components[0].id).toBe('b');
  });
});

describe('clearAll', () => {
  it('컴포넌트 목록을 비운다', () => {
    const stored = [{ ...makeComponent(), createdAt: '2025-01-01T00:00:00.000Z' }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    act(() => { result.current.clearAll(); });

    expect(result.current.components).toEqual([]);
  });

  it('localStorage도 비운다', () => {
    const stored = [{ ...makeComponent(), createdAt: '2025-01-01T00:00:00.000Z' }];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    const { result } = renderHook(() => useComponentGenerator());
    act(() => { result.current.clearAll(); });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    expect(saved).toEqual([]);
  });
});
