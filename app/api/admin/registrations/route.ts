import { RegistrationModel, PaymentModel } from '../../../../server/models/schemas';
import { connectMongo } from '../../../../lib/server/mongodb';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const adminKey = process.env.ADMIN_DASHBOARD_KEY;
  const suppliedKey = request.headers.get('x-admin-key');

  if (!adminKey) {
    return Response.json(
      { error: 'Admin dashboard is not configured. Set ADMIN_DASHBOARD_KEY.' },
      { status: 503 }
    );
  }
  if (!suppliedKey || suppliedKey !== adminKey) {
    return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  try {
    await connectMongo();
    const registrations = await RegistrationModel.find({})
      .sort({ createdAt: -1 })
      .lean();
    const payments = await PaymentModel.find({})
      .select('registrationId transactionId amount status')
      .lean();

    const paymentByRegistration = new Map(
      payments.map((payment) => [String(payment.registrationId), payment])
    );

    const orders = registrations.map((registration) => {
      const payment = paymentByRegistration.get(String(registration._id));
      return {
        id: String(registration._id),
        registrationCode: registration.registrationCode,
        donorName: registration.fullName,
        email: registration.email,
        phone: registration.phone,
        packageName: registration.packageName,
        packageSlug: registration.packageSlug,
        sampleCount: registration.sampleCount,
        estimatedDonorPayout: registration.estimatedDonorPayout,
        totalAmount: registration.totalRegistrationPaid,
        transactionId: payment?.transactionId || '',
        registrationStatus: registration.status,
        paymentStatus: payment?.status || 'Pending Verification',
        submittedAt: registration.createdAt,
      };
    });

    return Response.json({
      orders,
      summary: {
        total: orders.length,
        underVerification: orders.filter(
          (order) => order.registrationStatus === 'Payment Under Verification'
        ).length,
        approved: orders.filter((order) => order.registrationStatus === 'Approved').length,
        paymentRejected: orders.filter(
          (order) => order.paymentStatus === 'Payment Rejected'
        ).length,
      },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unable to load orders.' },
      { status: 500 }
    );
  }
}
