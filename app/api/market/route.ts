import { NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';

const yahooFinance = new YahooFinance();

export const revalidate = 60; 

export async function GET() {
  try {
    
   const symbols = ['BBRI.JK', 'BBNI.JK', '^JKSE', 'XAUUSD=X'];
    
    // Cukup panggil satu kali saja di sini
    const quotes = await yahooFinance.quote(symbols);
    
    // Hapus tipe (q: {...}) dan biarkan menjadi (q) saja
    const formattedStocksAndForex = quotes.map((q) => {
      
      // Kita beritahu TypeScript: "Anggap saja ini objek biasa yang aman"
      const asset = q as Record<string, unknown>;
      
      // Kita definisikan tipenya satu per satu saat diambil
      return {
        symbol: asset.symbol as string,
        price: asset.regularMarketPrice as number,
        changePercent: asset.regularMarketChangePercent as number,
      };
    });

    const cgResponse = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd&include_24hr_change=true');
    const cgData = await cgResponse.json();
    
    const formattedCrypto = [
      {
        symbol: 'BTC',
        price: cgData.bitcoin.usd,
        changePercent: cgData.bitcoin.usd_24h_change
      },
      {
        symbol: 'ETH',
        price: cgData.ethereum.usd,
        changePercent: cgData.ethereum.usd_24h_change
      }
    ];

    return NextResponse.json({
      success: true,
      data: [...formattedStocksAndForex, ...formattedCrypto]
    });

  } catch (error: unknown) {
    // Perbaikan 2: TypeScript modern mewajibkan tipe 'unknown' pada error catch
    // lalu kita cek apakah itu benar-benar objek Error
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    return NextResponse.json(
      { 
        success: false, 
        message: 'Gagal mengambil data market', 
        error: errorMessage 
      }, 
      { status: 500 }
    );
  }
}