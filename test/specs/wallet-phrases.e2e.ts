import OnboardPage from '../pages/onboard.page.ts'
import WalletManagementPage from '../pages/wallet-management.page.ts'
import ShowHideWalletsPage from '../pages/show-hide-wallets.page.ts'
import { TEST_PASSWORD } from '../data/test-data.ts'

describe('Wallet management', () => {
    it('adds two wallets from the recovery phrase via "Show or hide wallets"', async () => {
        await OnboardPage.open()

        await OnboardPage.clickGetStarted()
        await OnboardPage.clickCreateNewWallet()

        await OnboardPage.enterPassword(TEST_PASSWORD)

        await OnboardPage.enterRepeatPassword(TEST_PASSWORD)

        await OnboardPage.checkTermsAndPrivacy()
        await expect(OnboardPage.checkboxTerms).toBeSelected()

        await OnboardPage.clickContinue()

        await WalletManagementPage.clickWalletManagement()

        await expect(WalletManagementPage.recoveryPhraseWalletNames[0]).toHaveText('Main Wallet')

        await WalletManagementPage.clickRecoveryPhraseThreeDots()

        await WalletManagementPage.clickShowOrHideWallets()

        await expect(ShowHideWalletsPage.toggles[0]).toBeDisabled()
        await expect(ShowHideWalletsPage.toggles[0]).toHaveAttribute('aria-checked', 'true')

        const originalWallet = await ShowHideWalletsPage.getWalletAddress(0)

        await ShowHideWalletsPage.selectItem(2)
        await ShowHideWalletsPage.selectItem(3)
        await expect(ShowHideWalletsPage.toggles[2]).toHaveAttribute('aria-checked', 'true')
        await expect(ShowHideWalletsPage.toggles[3]).toHaveAttribute('aria-checked', 'true')
        const addedWallets = [
            await ShowHideWalletsPage.getWalletAddress(2),
            await ShowHideWalletsPage.getWalletAddress(3),
        ]

        await ShowHideWalletsPage.clickSave()

        await expect(WalletManagementPage.recoveryPhraseWallets).toBeElementsArrayOfSize(3)
        const listed = await WalletManagementPage.getRecoveryPhraseWalletAddresses()
        expect(listed).toEqual([originalWallet, addedWallets[0], addedWallets[1]])
    })
})
