import { configDefaults, defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';
import { STANDALONE_NODE_TESTS } from './scripts/node-tests.manifest.mjs';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      exclude: [...configDefaults.exclude, ...STANDALONE_NODE_TESTS],
    },
  }),
);
