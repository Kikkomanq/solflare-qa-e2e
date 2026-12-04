import OnboardPage from '../pages/onboard.page.ts'
import WalletManagementPage from '../pages/wallet-management.page.ts'
import ShowHideWalletsPage from '../pages/show-hide-wallets.page.ts'

const PASSWORD = 'Qa!Onboarding123'

describe('Wallet management', () => {
    it('adds two wallets from the recovery phrase via "Show or hide wallets"', async () => {
        await OnboardPage.open()

        await OnboardPage.startNewWallet()

        await OnboardPage.setPassword(PASSWORD)

        await OnboardPage.acceptTerms()
        await expect(OnboardPage.checkboxTerms).toBeSelected()

        await OnboardPage.clickContinue()

        await WalletManagementPage.open()

        await expect(WalletManagementPage.recoveryPhraseWalletNames[0]).toHaveText('Main Wallet')

        await WalletManagementPage.openShowOrHideWallets()

        await expect(ShowHideWalletsPage.toggles[0]).toBeDisabled()
        await expect(ShowHideWalletsPage.toggles[0]).toHaveAttribute('aria-checked', 'true')

        await ShowHideWalletsPage.switchOn(2)
        await ShowHideWalletsPage.switchOn(3)
        await expect(ShowHideWalletsPage.toggles[2]).toHaveAttribute('aria-checked', 'true')
        await expect(ShowHideWalletsPage.toggles[3]).toHaveAttribute('aria-checked', 'true')

        await ShowHideWalletsPage.clickSave()

        await expect(WalletManagementPage.recoveryPhraseWallets).toBeElementsArrayOfSize(3)
    })
})
