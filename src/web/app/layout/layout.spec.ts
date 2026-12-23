import { TestBed } from '@angular/core/testing';

import { provideHttpClient } from '@angular/common/http';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import { provideAppState } from '../app.state';
import { DENSITY_KEY } from './layout.effects';
import { LayoutFacade } from './layout.facade';

const getShown = (): string | undefined => document.documentElement.dataset['density'];

/** Starts the application state, as opening the page does. */
function start(): LayoutFacade {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideAppState()] });
  return TestBed.inject(LayoutFacade);
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset['density'];
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('layout', () => {
  it.each([null, 'narrow'])('is compact if the saved value is %s', (saved) => {
    if (saved !== null) localStorage.setItem(DENSITY_KEY, saved);
    expect(start().isCompact()).toBe(true);
    expect(getShown()).toBe('compact');
  });

  it('shows and saves a choice, and restores it later', () => {
    const layout = start();
    layout.setCompact(false);
    expect(layout.isCompact()).toBe(false);
    expect(getShown()).toBe('roomy');
    expect(localStorage.getItem(DENSITY_KEY)).toBe('roomy');

    const reopened = start();
    expect(reopened.isCompact()).toBe(false);
    expect(getShown()).toBe('roomy');

    reopened.setCompact(true);
    expect(getShown()).toBe('compact');
    expect(start().isCompact()).toBe(true);
  });

  it('still switches if the browser blocks storage', () => {
    const block = (): never => {
      throw new DOMException('Blocked', 'SecurityError');
    };
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(block);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(block);
    const layout = start();
    expect(getShown()).toBe('compact');
    layout.setCompact(false);
    expect(getShown()).toBe('roomy');
    layout.setCompact(true);
    expect(getShown()).toBe('compact');
  });
});
