import { Prism } from 'prism-react-renderer';

// Expose prism-react-renderer's Prism instance globally before loading extra PrismJS grammars
const globalScope = globalThis as unknown as { Prism?: typeof Prism };
if (!globalScope.Prism) {
  globalScope.Prism = Prism;
}

export { Prism };
