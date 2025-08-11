/* eslint-disable @typescript-eslint/ban-ts-comment */
import '@testing-library/jest-dom';

// This file is used to set up the testing environment for Vitest.
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// @ts-ignore
global.ResizeObserver = ResizeObserver;
// @ts-ignore
global.IntersectionObserver = IntersectionObserver;

if (!('matchMedia' in window)) {
  // @ts-ignore
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
}

// Mocking getComputedStyle to avoid errors in tests
const gc: any = () => ({ getPropertyValue: () => '' });
Object.defineProperty(window, 'getComputedStyle', { value: gc });
