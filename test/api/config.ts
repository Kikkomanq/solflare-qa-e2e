export const BASE_URL = process.env.API_BASE_URL ?? 'https://wallet-api.solflare.com'

export const ADDRESSES = [
    '96Y3j66AX16noUAAVriW8bmwTGzV1PVqBKCEArPd5fuU',
    '7eXxD3vQww9cgBgD3gb7iqTriAzAmCBXFBMpdDi71P3i',
] as const

export const NETWORKS = ['mainnet', 'devnet', 'testnet'] as const
export type Network = (typeof NETWORKS)[number]

export const REQUEST_TIMEOUT_MS = 15_000

export const TOLERANCE = {
    SAME_RESPONSE: 1e-6,
    CROSS_REQUEST_ABS: 0.01,
    CROSS_REQUEST_REL: 0.005,
} as const
