import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom implements neither of these, and both are used on every route:
// useScrollReveal and useNavOverDark construct an IntersectionObserver, and
// the motion system reads matchMedia. Without them every render throws.
class NoopObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

vi.stubGlobal('IntersectionObserver', NoopObserver);
vi.stubGlobal('ResizeObserver', NoopObserver);

// jsdom has no SVG geometry. The opening measures its routes with these; what it
// does with real lengths is covered by its own tests and by a browser.
Object.assign(SVGElement.prototype, {
  getTotalLength: () => 0,
  getPointAtLength: () => ({ x: 0, y: 0 }),
});

// Configurable as well as writable, so a test can swap it out with
// Object.defineProperty and not only assign to it.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  configurable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});

// jsdom has no layout engine, so scrollIntoView and scrollTo are absent.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

afterEach(() => {
  cleanup();
});
