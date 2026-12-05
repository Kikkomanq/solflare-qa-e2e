import type { AxiosInstance, AxiosResponse } from 'axios'
import type { Network } from './config.ts'

export function getTokens(api: AxiosInstance, address: string, network?: Network | string): Promise<AxiosResponse> {
    return api.get(`/v3/portfolio/tokens/${encodeURIComponent(address)}`, {
        params: network === undefined ? {} : { network },
    })
}

export interface BalancesBody {
    pubkeys?: string[]
    currency?: string
    general?: boolean
    network?: Network | string
}

export function balancesBody(addresses: readonly string[], overrides: Partial<BalancesBody> = {}): BalancesBody {
    return {
        pubkeys: addresses.map((address) => `1${address}`),
        currency: 'usd',
        general: true,
        network: 'mainnet',
        ...overrides,
    }
}

export function postBalances(api: AxiosInstance, body: BalancesBody): Promise<AxiosResponse> {
    return api.post('/v2/portfolio/balances', body)
}
