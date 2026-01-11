import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const DEFAULT_MARKETS = [
  {
    symbol: 'BTC/USD',
    baseAsset: 'BTC',
    quoteAsset: 'USD',
    currentPrice: 45000,
    priceChange24h: 2.5,
    volume24h: 1000000000,
    spread: 0.01,
    volatility: 0.05,
    status: 'ACTIVE' as const,
  },
  {
    symbol: 'ETH/USD',
    baseAsset: 'ETH',
    quoteAsset: 'USD',
    currentPrice: 2800,
    priceChange24h: -1.2,
    volume24h: 500000000,
    spread: 0.02,
    volatility: 0.06,
    status: 'ACTIVE' as const,
  },
  {
    symbol: 'SOL/USD',
    baseAsset: 'SOL',
    quoteAsset: 'USD',
    currentPrice: 150,
    priceChange24h: 5.3,
    volume24h: 200000000,
    spread: 0.03,
    volatility: 0.08,
    status: 'ACTIVE' as const,
  },
  {
    symbol: 'BNB/USD',
    baseAsset: 'BNB',
    quoteAsset: 'USD',
    currentPrice: 350,
    priceChange24h: 0.8,
    volume24h: 100000000,
    spread: 0.02,
    volatility: 0.04,
    status: 'ACTIVE' as const,
  },
  {
    symbol: 'ADA/USD',
    baseAsset: 'ADA',
    quoteAsset: 'USD',
    currentPrice: 0.5,
    priceChange24h: -2.1,
    volume24h: 50000000,
    spread: 0.04,
    volatility: 0.07,
    status: 'ACTIVE' as const,
  },
  {
    symbol: 'XRP/USD',
    baseAsset: 'XRP',
    quoteAsset: 'USD',
    currentPrice: 0.6,
    priceChange24h: 1.5,
    volume24h: 300000000,
    spread: 0.03,
    volatility: 0.06,
    status: 'ACTIVE' as const,
  },
  {
    symbol: 'DOGE/USD',
    baseAsset: 'DOGE',
    quoteAsset: 'USD',
    currentPrice: 0.08,
    priceChange24h: 3.2,
    volume24h: 80000000,
    spread: 0.05,
    volatility: 0.12,
    status: 'ACTIVE' as const,
  },
  {
    symbol: 'MATIC/USD',
    baseAsset: 'MATIC',
    quoteAsset: 'USD',
    currentPrice: 0.9,
    priceChange24h: -0.5,
    volume24h: 60000000,
    spread: 0.03,
    volatility: 0.05,
    status: 'ACTIVE' as const,
  },
]

async function main() {
  console.log('🌱 Seeding markets...')

  for (const marketData of DEFAULT_MARKETS) {
    try {
      const existing = await prisma.market.findUnique({
        where: { symbol: marketData.symbol },
      })

      if (existing) {
        console.log(`⏭️  Market ${marketData.symbol} already exists, skipping...`)
        continue
      }

      await prisma.market.create({
        data: marketData,
      })

      console.log(`✅ Created market: ${marketData.symbol}`)
    } catch (error) {
      console.error(`❌ Error creating market ${marketData.symbol}:`, error)
    }
  }

  console.log('✅ Markets seeding complete!')
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
