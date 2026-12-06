import { z } from 'zod'

export const ValueSummarySchema = z.object({
    total: z.number(),
    change: z.number(),
    percentage: z.number(),
})

export const PriceSchema = z.object({
    price: z.number(),
    currency: z.string(),
})

export const TokenSchema = z.object({
    name: z.string(),
    symbol: z.string(),
    mint: z.string(),
    totalUiAmount: z.number().nonnegative(),
    isStock: z.boolean(),
    price: PriceSchema.nullish(),
})

export const TokensResponseSchema = z.object({
    tokens: z.array(TokenSchema),
    value: ValueSummarySchema,
    tokensValue: ValueSummarySchema,
    stocksValue: ValueSummarySchema,
    errors: z.array(z.unknown()),
})

export const BalancesResponseSchema = z.object({
    netWorth: z.number(),
    netWorthChange: z.number(),
    data: z.array(
        z.object({
            publicKey: z.string(),
            value: z.number(),
        }),
    ),
})

export const ValidationErrorSchema = z.object({
    type: z.literal('HttpValidationError'),
    message: z.string(),
    code: z.literal(400),
})

export type Token = z.infer<typeof TokenSchema>
