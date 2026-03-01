import { defineBuildConfig } from 'unbuild';

export default defineBuildConfig({
  entries: ['src/index'],
  declaration: true, // Auto-generates your .d.ts files
  clean: true,       // Cleans the dist folder before every build
  rollup: {
    emitCJS: true,   // Supports older CommonJS Node projects
  },
});