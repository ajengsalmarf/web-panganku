import { BASE_DEMAND, GRADE_INFO, REGIONS } from './kb';
import type { FoodRequest, Product } from './types';

export interface MatchResult {
  request: FoodRequest;
  score: number;
  reasons: string[];
}

/** Smart Matching: skor kecocokan produk surplus dengan sebuah Food Request. */
export function scoreMatch(product: Product, request: FoodRequest): MatchResult {
  let score = 0;
  const reasons: string[] = [];

  // Grade E bukan untuk konsumsi manusia: hanya peternak (pakan/kompos)
  // yang boleh dicocokkan. Permintaan konsumsi tidak pernah dipasangkan.
  if (product.grade === 'E' && request.role !== 'peternak') {
    return { request, score: 0, reasons };
  }

  if (product.name.toLowerCase() === request.commodityName.toLowerCase() || product.name.includes(request.commodityName.split(' ')[0])) {
    score += 45;
    reasons.push('Komoditas sesuai permintaan');
  }
  if (product.region === request.region) {
    score += 25;
    reasons.push('Berada di wilayah yang sama');
  }
  if (GRADE_INFO[product.grade].roles.includes(request.role)) {
    score += 18;
    reasons.push('Jenis pengguna cocok dengan grade');
  }
  const price = Math.round((product.basePrice * GRADE_INFO[product.grade].factor) / 100) * 100;
  if (request.maxPrice >= price) {
    score += 10;
    reasons.push('Harga di bawah batas pembeli');
  }
  if (request.qtyKg <= product.stockKg) {
    score += 7;
    reasons.push('Stok mencukupi kebutuhan');
  }

  return { request, score: Math.min(99, score), reasons };
}

export function matchesForProduct(product: Product, requests: FoodRequest[]): MatchResult[] {
  return requests
    .filter((r) => r.status === 'terbuka')
    .map((r) => scoreMatch(product, r))
    .filter((m) => m.score >= 25)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}

export function matchesForRequest(request: FoodRequest, products: Product[]): Array<{ product: Product; score: number }> {
  return products
    .filter((p) => p.stockKg > 0)
    .map((p) => ({ product: p, score: scoreMatch(p, request).score }))
    .filter((m) => m.score >= 45)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export interface RegionStat {
  region: string;
  supply: number;
  demand: number;
  ratio: number;
  status: 'surplus' | 'kekurangan' | 'seimbang';
}

export function regionStats(products: Product[], requests: FoodRequest[]): RegionStat[] {
  return REGIONS.map((region) => {
    const supply = products
      .filter((p) => p.region === region && p.stockKg > 0)
      .reduce((sum, p) => sum + p.stockKg, 0);
    const requestDemand = requests
      .filter((r) => r.region === region && r.status === 'terbuka')
      .reduce((sum, r) => sum + r.qtyKg, 0);
    const demand = (BASE_DEMAND[region] ?? 60) + requestDemand;
    const ratio = supply / Math.max(1, demand);
    return {
      region,
      supply: Math.round(supply),
      demand: Math.round(demand),
      ratio,
      status: ratio > 1.25 ? 'surplus' : ratio < 0.8 ? 'kekurangan' : 'seimbang',
    };
  });
}

export function heatmapInsights(stats: RegionStat[]): string[] {
  const surplus = [...stats].sort((a, b) => b.ratio - a.ratio)[0];
  const deficit = [...stats].sort((a, b) => a.ratio - b.ratio)[0];
  const insights: string[] = [];
  if (surplus && surplus.status !== 'kekurangan') {
    insights.push(
      `${surplus.region} memiliki kelebihan pasokan ${Math.round((surplus.ratio - 1) * 100)}%. Alihkan surplus ke wilayah dengan kebutuhan tinggi sebelum turun grade.`,
    );
  }
  if (deficit && deficit.status !== 'surplus') {
    insights.push(
      `${deficit.region} kekurangan pasokan ${Math.round((1 - deficit.ratio) * 100)}%. Prioritaskan Smart Matching untuk pengiriman ke wilayah ini.`,
    );
  }
  const urgent = stats.filter((s) => s.status === 'surplus').length;
  insights.push(
    `${urgent} dari ${stats.length} wilayah berstatus surplus. Produk dengan Food Rescue Timer terpendek diprioritaskan untuk redistribusi lintas wilayah.`,
  );
  return insights;
}
