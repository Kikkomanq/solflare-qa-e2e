import { epic, tags } from 'allure-js-commons'

export const mochaHooks = {
    async beforeEach() {
        await epic('API tests')
        await tags('@smoke', '@prod')
    },
}
