import { ContactMessageModel } from '../../../server/models/schemas';
import { connectMongo } from '../../../lib/server/mongodb';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (fullName.length < 2 || !email || subject.length < 2 || message.length < 10) {
      return Response.json({ error: 'Please complete all required contact fields.' }, { status: 400 });
    }

    await connectMongo();
    await ContactMessageModel.create({ fullName, email, phone: phone || null, subject, message });
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unable to submit message.' },
      { status: 500 }
    );
  }
}
