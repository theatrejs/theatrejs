const {defineConfig} = require('lint-staged/config');

const configuration = defineConfig({

    '{sources,tests,tools/playwright/sandboxes/sources}/**/*': 'eslint --config ./tools/eslint/eslint.config.js'
});

module.exports = configuration;
