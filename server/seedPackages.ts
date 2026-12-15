import { APP_CONFIG } from '../src/config/appConfig.ts';
import { PackageModel } from './models/schemas.ts';

export async function seedDefaultPackages(): Promise<number> {
  const sampleTiers = APP_CONFIG.pricing.packages.filter((p) => !p.isCustom);

  let upsertedCount = 0;
  for (let i = 0; i < sampleTiers.length; i += 1) {
    const tier = sampleTiers[i];
    await PackageModel.findOneAndUpdate(
      { slug: tier.slug },
      {
        $set: {
          slug: tier.slug,
          name: `${tier.name} Package`,
          tagline: tier.tagline,
          minSamples: tier.minSamples,
          maxSamples: tier.maxSamples,
          defaultSamples: tier.defaultSamples,
          registrationFee: tier.registrationFeeInr,
          payoutPerSample: tier.payoutPerSampleInr,
          isPopular: Boolean(tier.isPopular),
          features: [...tier.features],
          displayOrder: i + 1,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    upsertedCount += 1;
  }

  return upsertedCount;
}
