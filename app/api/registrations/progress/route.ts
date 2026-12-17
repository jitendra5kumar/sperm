import { RegistrationProgressModel } from '../../../../server/models/schemas';
import { connectMongo } from '../../../../lib/server/mongodb';

export const runtime = 'nodejs';

const STEP_NAMES: Record<number, string> = {
  1: 'Basic Details',
  2: 'Select Package',
  3: 'UPI Payment',
};

export async function POST(request: Request) {
  try {
    await connectMongo();
    const payload = (await request.json()) as Record<string, unknown>;
    const registrationUuid = String(payload.registrationUuid || '').trim();
    const registrationCode = String(payload.registrationCode || '').trim();
    const currentStep = Number(payload.currentStep);

    if (!registrationUuid || !registrationCode) {
      return Response.json(
        { error: 'Registration identifiers are required.' },
        { status: 400 }
      );
    }
    if (!Number.isInteger(currentStep) || currentStep < 1 || currentStep > 3) {
      return Response.json(
        { error: 'Invalid registration step.' },
        { status: 400 }
      );
    }

    const submitted = payload.status === 'Submitted';
    await RegistrationProgressModel.findOneAndUpdate(
      { registrationUuid },
      {
        $set: {
          registrationCode,
          fullName: String(payload.fullName || '').trim(),
          email: String(payload.email || '').trim().toLowerCase(),
          phone: String(payload.phone || '').trim(),
          currentStep,
          stepName: STEP_NAMES[currentStep],
          status: submitted ? 'Submitted' : 'In Progress',
        },
        $max: { maxStepReached: currentStep },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return Response.json({ ok: true, currentStep, stepName: STEP_NAMES[currentStep] });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unable to save registration progress.' },
      { status: 500 }
    );
  }
}
