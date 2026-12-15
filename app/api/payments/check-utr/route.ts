import { PaymentModel } from '../../../../server/models/schemas';
import { connectMongo } from '../../../../lib/server/mongodb';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const transactionId = String(searchParams.get('transactionId') || '').trim().toUpperCase();
  if (!transactionId) return Response.json({ used: false });

  try {
    await connectMongo();
    const existing = await PaymentModel.exists({ transactionId });
    return Response.json({ used: Boolean(existing) });
  } catch {
    return Response.json({ error: 'Unable to check transaction ID.' }, { status: 503 });
  }
}
