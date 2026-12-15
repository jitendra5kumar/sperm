import nodemailer from 'nodemailer';
import { APP_CONFIG } from '../src/config/appConfig.ts';

export interface EmailConfirmationInput {
  donorName: string;
  email: string;
  registrationCode: string;
  packageName: string;
  sampleCount: number;
  estimatedDonorPayout: number;
  totalRegistrationPaid: number;
  transactionId: string;
}

export async function sendRegistrationConfirmationEmail(
  payload: EmailConfirmationInput
): Promise<{ sent: boolean; note: string }> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from =
    process.env.SMTP_FROM ||
    `"${APP_CONFIG.brand.name}" <${APP_CONFIG.brand.supportEmail}>`;

  if (!host || !user || !pass) {
    return {
      sent: false,
      note: `Confirmation summary recorded for ${payload.email} (configure SMTP in .env to enable live email dispatch).`,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #0284c7; margin-top: 0;">${APP_CONFIG.brand.name}</h2>
        <p>Dear <strong>${payload.donorName}</strong>,</p>
        <p>Thank you for submitting your confidential donor registration and one-time registration fee proof.</p>
        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 14px; margin: 16px 0;">
          <p style="margin: 0; color: #065f46;"><strong>Estimated Donor Payout (You Will Receive):</strong> INR ${payload.estimatedDonorPayout.toLocaleString('en-IN')}</p>
        </div>
        <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 12px; padding: 16px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Registration ID:</strong> ${payload.registrationCode}</p>
          <p style="margin: 4px 0;"><strong>Donor Plan:</strong> ${payload.packageName} (${payload.sampleCount} samples)</p>
          <p style="margin: 4px 0;"><strong>Registration Fee Paid:</strong> INR ${payload.totalRegistrationPaid.toLocaleString('en-IN')}</p>
          <p style="margin: 4px 0;"><strong>Transaction ID / UTR:</strong> ${payload.transactionId}</p>
          <p style="margin: 4px 0;"><strong>Status:</strong> Payment Under Verification</p>
        </div>
        <p><strong>Next Steps:</strong> We will verify your payment and contact you within 24–48 hours.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #64748b;">${APP_CONFIG.disclaimer}</p>
      </div>
    `;

    await transporter.sendMail({
      from,
      to: payload.email,
      subject: `${APP_CONFIG.brand.name} — Registration Received (${payload.registrationCode})`,
      html,
    });

    return {
      sent: true,
      note: `Confirmation email sent to ${payload.email}.`,
    };
  } catch (err) {
    console.error('Email send error:', err);
    return {
      sent: false,
      note: `Registration saved; email delivery to ${payload.email} pending.`,
    };
  }
}
