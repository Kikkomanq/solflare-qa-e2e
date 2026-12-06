import { epic } from 'allure-js-commons'

export const mochaHooks = {
    async beforeEach() {
        await epic('API tests')
    },
}
