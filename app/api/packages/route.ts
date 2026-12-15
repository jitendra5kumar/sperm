import { APP_CONFIG, type PackageTierConfig } from '../../../src/config/appConfig';
import { PackageModel } from '../../../server/models/schemas';
import { connectMongo } from '../../../lib/server/mongodb';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await connectMongo();
    const rows = await PackageModel.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
    if (!rows.length) {
      return Response.json({ packages: APP_CONFIG.pricing.packages, source: 'config' });
    }

    const packages: PackageTierConfig[] = rows.map((row) => {
      const fallback =
        APP_CONFIG.pricing.packages.find((item) => item.slug === row.slug) ||
        APP_CONFIG.pricing.packages[0];
      return {
        slug: row.slug as PackageTierConfig['slug'],
        name: String(row.name).replace(/\s*Package$/i, ''),
        tagline: row.tagline,
        minSamples: row.minSamples,
        maxSamples: row.maxSamples,
        defaultSamples: row.defaultSamples,
        registrationFeeInr: row.registrationFee ?? fallback.registrationFeeInr,
        payoutPerSampleInr: row.payoutPerSample ?? fallback.payoutPerSampleInr,
        isPopular: Boolean(row.isPopular),
        features: Array.isArray(row.features) ? row.features.map(String) : [],
      };
    });

    if (!packages.some((item) => item.slug === 'custom')) {
      const custom = APP_CONFIG.pricing.packages.find((item) => item.slug === 'custom');
      if (custom) packages.push(custom);
    }

    return Response.json({ packages, source: 'mongodb' });
  } catch {
    return Response.json({ packages: APP_CONFIG.pricing.packages, source: 'config' });
  }
}
