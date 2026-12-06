import { defineConfig } from 'allure'

export default defineConfig({
    name: 'Solflare QA',
    plugins: {
        awesome: {
            options: {
                reportName: 'Solflare QA',
                groupBy: ['epic', 'parentSuite', 'suite', 'subSuite'],
            },
        },
    },
})
