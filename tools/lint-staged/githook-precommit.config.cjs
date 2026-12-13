const {defineConfig} = require('lint-staged/config');

const configuration = defineConfig({

    '{sources,tests,tools/playwright/sandboxes/sources}/**/*': [

        'eslint --config ./tools/eslint/eslint.config.js',
        () => 'npm run test'
    ]
});

module.exports = configuration;
