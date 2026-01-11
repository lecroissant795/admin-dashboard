import { prisma } from './db'

/**
 * Market data provider interface
 * You can swap implementations (CoinGecko, Binance, CoinMarketCap, etc.)
 */
interface MarketDataProvider {
  fetchPrice(symbol: string): Promise<number | null>
  fetchMarketData(symbol: string): Promise<{
    price: number
    priceChange24h: number
    volume24h: number
  } | null>
}

/**
 * CoinGecko API implementation (free tier, no API key required)
 * Documentation: https://www.coingecko.com/en/api/documentation
 */
class CoinGeckoProvider implements MarketDataProvider {
  private baseUrl = 'https://api.coingecko.com/api/v3'

  // Map trading symbols to CoinGecko IDs
  private symbolToId: Record<string, string> = {
    'BTC': 'bitcoin',
    'ETH': 'ethereum',
    'SOL': 'solana',
    'BNB': 'binancecoin',
    'ADA': 'cardano',
    'XRP': 'ripple',
    'DOGE': 'dogecoin',
    'MATIC': 'matic-network',
    'USDT': 'tether',
    'USDC': 'usd-coin',
    'DOT': 'polkadot',
    'AVAX': 'avalanche-2',
    'LINK': 'chainlink',
    'UNI': 'uniswap',
    'LTC': 'litecoin',
  }

  private getCoinId(baseAsset: string): string | null {
    return this.symbolToId[baseAsset.toUpperCase()] || null
  }

  async fetchPrice(symbol: string): Promise<number | null> {
    const [baseAsset] = symbol.split('/')
    const coinId = this.getCoinId(baseAsset)
    if (!coinId) return null

    try {
      const response = await fetch(
        `${this.baseUrl}/simple/price?ids=${coinId}&vs_currencies=usd`
      )
      const data = await response.json()
      return data[coinId]?.usd || null
    } catch (error) {
      console.error(`Failed to fetch price for ${symbol}:`, error)
      return null
    }
  }

  async fetchMarketData(symbol: string): Promise<{
    price: number
    priceChange24h: number
    volume24h: number
  } | null> {
    const [baseAsset] = symbol.split('/')
    const coinId = this.getCoinId(baseAsset)
    if (!coinId) return null

    try {
      const response = await fetch(
        `${this.baseUrl}/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`
      )
      const data = await response.json()
      const marketData = data.market_data

      if (!marketData) return null

      return {
        price: marketData.current_price?.usd || 0,
        priceChange24h: marketData.price_change_percentage_24h || 0,
        volume24h: marketData.total_volume?.usd || 0,
      }
    } catch (error) {
      console.error(`Failed to fetch market data for ${symbol}:`, error)
      return null
    }
  }
}

/**
 * Binance API implementation (free, no API key required for public data)
 * Documentation: https://binance-docs.github.io/apidocs/spot/en/#symbol-price-ticker
 */
class BinanceProvider implements MarketDataProvider {
  private baseUrl = 'https://api.binance.com/api/v3'

  private normalizeSymbol(symbol: string): string {
    // Convert BTC/USD to BTCUSDT (Binance uses USDT as USD proxy)
    const [base, quote] = symbol.split('/')
    if (quote === 'USD') {
      return `${base}USDT`
    }
    return `${base}${quote}`
  }

  async fetchPrice(symbol: string): Promise<number | null> {
    const binanceSymbol = this.normalizeSymbol(symbol)
    try {
      const response = await fetch(`${this.baseUrl}/ticker/price?symbol=${binanceSymbol}`)
      const data = await response.json()
      return parseFloat(data.price) || null
    } catch (error) {
      console.error(`Failed to fetch price for ${symbol}:`, error)
      return null
    }
  }

  async fetchMarketData(symbol: string): Promise<{
    price: number
    priceChange24h: number
    volume24h: number
  } | null> {
    const binanceSymbol = this.normalizeSymbol(symbol)
    try {
      const response = await fetch(`${this.baseUrl}/ticker/24hr?symbol=${binanceSymbol}`)
      const data = await response.json()

      if (data.code) {
        // Binance error response
        return null
      }

      const price = parseFloat(data.lastPrice) || 0
      const priceChange24h = parseFloat(data.priceChangePercent) || 0
      const volume24h = parseFloat(data.quoteVolume) || 0 // quoteVolume is in USDT

      return {
        price,
        priceChange24h,
        volume24h,
      }
    } catch (error) {
      console.error(`Failed to fetch market data for ${symbol}:`, error)
      return null
    }
  }
}

// Default provider (can be changed via environment variable)
const getProvider = (): MarketDataProvider => {
  const provider = process.env.MARKET_DATA_PROVIDER || 'binance'
  
  switch (provider.toLowerCase()) {
    case 'coingecko':
      return new CoinGeckoProvider()
    case 'binance':
    default:
      return new BinanceProvider()
  }
}

/**
 * Update market data for a single market
 */
export async function updateMarketData(marketId: string): Promise<boolean> {
  try {
    const market = await prisma.market.findUnique({
      where: { id: marketId },
    })

    if (!market) {
      console.error(`Market ${marketId} not found`)
      return false
    }

    const provider = getProvider()
    const data = await provider.fetchMarketData(market.symbol)

    if (!data) {
      console.warn(`Failed to fetch data for ${market.symbol}`)
      return false
    }

    // Calculate spread (mock for now - would need order book data)
    const spread = market.spread || 0.01

    // Calculate volatility (mock for now - would need historical data)
    const volatility = market.volatility || 0.05

    await prisma.market.update({
      where: { id: marketId },
      data: {
        currentPrice: data.price,
        priceChange24h: data.priceChange24h,
        volume24h: data.volume24h,
        spread,
        volatility,
        updatedAt: new Date(),
      },
    })

    return true
  } catch (error) {
    console.error(`Error updating market ${marketId}:`, error)
    return false
  }
}

/**
 * Update all active markets
 */
export async function updateAllMarkets(): Promise<{ success: number; failed: number }> {
  const markets = await prisma.market.findMany({
    where: {
      status: 'ACTIVE',
    },
  })

  let success = 0
  let failed = 0

  // Update markets sequentially to avoid rate limiting
  for (const market of markets) {
    const result = await updateMarketData(market.id)
    if (result) {
      success++
    } else {
      failed++
    }

    // Small delay to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 200))
  }

  return { success, failed }
}
