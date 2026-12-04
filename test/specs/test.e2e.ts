import OnboardPage from '../pages/onboard.page.ts'

const PASSWORD = 'Qa!Onboarding123'

describe('Wallet management', () => {
    it('creates a new wallet through onboarding', async () => {
        await OnboardPage.open()

        await OnboardPage.startNewWallet()

        await OnboardPage.setPassword(PASSWORD)

        await OnboardPage.acceptTerms()
        await expect(OnboardPage.checkboxTerms).toBeSelected()

        await OnboardPage.clickContinue()

        await expect($('[data-testid="wallet-picker-avatar"]')).toBeDisplayed()
    })
})
