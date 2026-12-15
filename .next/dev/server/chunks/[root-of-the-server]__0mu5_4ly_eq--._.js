module.exports=[(()=>{"use strict";return["[project]/app/api/registrations/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "POST",
    ()=>POST,
    "runtime",
    ()=>runtime
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs/promises [external] (node:fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/config/appConfig.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/server/models/schemas.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server/mongodb.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$mailer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/server/mailer.ts [app-route] (ecmascript)");
;
;
;
;
;
;
;
const runtime = 'nodejs';
function normalizePhone(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    return digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
}
function calculateAge(dob) {
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - birth.getFullYear();
    const monthDiff = now.getMonth() - birth.getMonth();
    if (monthDiff < 0 || monthDiff === 0 && now.getDate() < birth.getDate()) age -= 1;
    return age;
}
async function POST(request) {
    let screenshotPath = null;
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["connectMongo"])();
        const form = await request.formData();
        const screenshot = form.get('paymentScreenshot');
        const payloadText = String(form.get('payload') || '{}');
        const payload = JSON.parse(payloadText);
        if (!(screenshot instanceof File)) {
            return Response.json({
                error: 'Payment Screenshot is required.'
            }, {
                status: 400
            });
        }
        if (![
            'image/jpeg',
            'image/png',
            'image/webp'
        ].includes(screenshot.type)) {
            return Response.json({
                error: 'Payment screenshot must be a JPG, PNG, or WEBP image.'
            }, {
                status: 400
            });
        }
        if (screenshot.size > 5 * 1024 * 1024) {
            return Response.json({
                error: 'Payment screenshot must be 5 MB or smaller.'
            }, {
                status: 400
            });
        }
        const phone = normalizePhone(payload.phone);
        if (!/^[6-9]\d{9}$/.test(phone)) {
            return Response.json({
                error: 'Please enter a valid 10-digit Indian mobile number.'
            }, {
                status: 400
            });
        }
        const age = calculateAge(payload.dateOfBirth);
        if (age === null || age < __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].eligibility.minAge || age > __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].eligibility.maxAge) {
            return Response.json({
                error: `Applicant age must be between ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].eligibility.minAge} and ${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].eligibility.maxAge} years.`
            }, {
                status: 400
            });
        }
        if (payload.knownInfections === 'yes' || payload.recreationalDrugUse === 'yes' || payload.alcoholStatus === 'heavy' || payload.familyGeneticConditions === 'yes' || payload.smokingStatus === 'regular') {
            return Response.json({
                error: 'Applicant does not meet medical screening eligibility criteria.'
            }, {
                status: 400
            });
        }
        const transactionId = String(payload.transactionId || '').trim().toUpperCase();
        if (!/^[A-Z0-9]{8,24}$/.test(transactionId)) {
            return Response.json({
                error: 'Invalid UPI Transaction ID / UTR format.'
            }, {
                status: 400
            });
        }
        if (await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PaymentModel"].exists({
            transactionId
        })) {
            return Response.json({
                error: 'This UPI Transaction ID / UTR number has already been used.'
            }, {
                status: 409
            });
        }
        const tier = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].pricing.packages.find((item)=>item.slug === payload.packageSlug) || __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].pricing.packages[1];
        const breakdown = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["calculatePriceBreakdown"])(tier, Number(payload.sampleCount));
        const screenshotRoot = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(process.cwd(), 'server', 'private_uploads', 'payment-screenshots');
        await __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["default"].mkdir(screenshotRoot, {
            recursive: true,
            mode: 0o700
        });
        const extension = screenshot.type === 'image/png' ? '.png' : screenshot.type === 'image/webp' ? '.webp' : '.jpg';
        const filename = `upi-screenshot-${Date.now()}-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(6).toString('hex')}${extension}`;
        screenshotPath = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(screenshotRoot, filename);
        await __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["default"].writeFile(screenshotPath, Buffer.from(await screenshot.arrayBuffer()), {
            mode: 0o600
        });
        const registration = await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["RegistrationModel"].create({
            registrationCode: String(payload.registrationCode).trim(),
            fullName: String(payload.fullName).trim(),
            email: String(payload.email).trim().toLowerCase(),
            phone: `+91${phone}`,
            dateOfBirth: new Date(payload.dateOfBirth),
            ageYears: age,
            city: String(payload.city).trim(),
            state: String(payload.state).trim(),
            heightCm: Number(payload.heightCm),
            weightKg: Number(payload.weightKg),
            bloodGroup: payload.bloodGroup,
            education: String(payload.education).trim(),
            occupation: String(payload.occupation).trim(),
            packageSlug: tier.slug,
            packageName: tier.name,
            sampleCount: breakdown.sampleCount,
            payoutPerSample: breakdown.payoutPerSample,
            estimatedDonorPayout: breakdown.estimatedDonorPayout,
            registrationFee: breakdown.registrationFee,
            gstRatePercent: breakdown.gstRatePercent,
            gstAmount: breakdown.gstAmount,
            totalRegistrationPaid: breakdown.totalRegistrationPayable,
            status: 'Payment Under Verification'
        });
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["HealthQuestionnaireModel"].create({
                registrationId: registration._id,
                medicalHistory: String(payload.medicalHistory || 'None').trim(),
                chronicConditions: payload.chronicConditions === 'yes',
                currentMedications: payload.currentMedications ? String(payload.currentMedications).trim() : null,
                smokingStatus: payload.smokingStatus,
                alcoholStatus: payload.alcoholStatus,
                recreationalDrugUse: payload.recreationalDrugUse === 'yes',
                familyGeneticConditions: payload.familyGeneticConditions === 'yes',
                geneticConditionDetails: payload.geneticConditionDetails || null,
                recentHighRiskTravel: payload.recentHighRiskTravel === 'yes',
                recentTravelDetails: payload.recentTravelDetails || null,
                knownInfections: payload.knownInfections === 'yes',
                isEligible: true
            });
            await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PaymentModel"].create({
                registrationId: registration._id,
                amount: breakdown.totalRegistrationPayable,
                registrationFee: breakdown.registrationFee,
                gstAmount: breakdown.gstAmount,
                transactionId,
                screenshotPath: __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].relative(process.cwd(), screenshotPath),
                status: 'Pending Verification'
            });
        } catch (error) {
            await Promise.allSettled([
                __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["HealthQuestionnaireModel"].deleteOne({
                    registrationId: registration._id
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PaymentModel"].deleteOne({
                    registrationId: registration._id
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["RegistrationModel"].deleteOne({
                    _id: registration._id
                })
            ]);
            if (screenshotPath) await __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["default"].unlink(screenshotPath).catch(()=>undefined);
            throw error;
        }
        const emailResult = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$mailer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sendRegistrationConfirmationEmail"])({
            donorName: registration.fullName,
            email: registration.email,
            registrationCode: registration.registrationCode,
            packageName: tier.name,
            sampleCount: breakdown.sampleCount,
            estimatedDonorPayout: breakdown.estimatedDonorPayout,
            totalRegistrationPaid: breakdown.totalRegistrationPayable,
            transactionId
        });
        return Response.json({
            receipt: {
                registrationUuid: String(registration._id),
                registrationCode: registration.registrationCode,
                donorName: registration.fullName,
                email: registration.email,
                phone: `+91 ${phone}`,
                packageName: tier.name,
                packageSlug: tier.slug,
                sampleCount: breakdown.sampleCount,
                payoutPerSample: breakdown.payoutPerSample,
                estimatedDonorPayout: breakdown.estimatedDonorPayout,
                registrationFee: breakdown.registrationFee,
                gstRatePercent: breakdown.gstRatePercent,
                gstAmount: breakdown.gstAmount,
                totalAmount: breakdown.totalRegistrationPayable,
                transactionId,
                registrationStatus: 'Payment Under Verification',
                paymentStatus: 'Pending Verification',
                submittedAtIso: new Date().toISOString(),
                emailSentNote: emailResult.note
            }
        }, {
            status: 201
        });
    } catch (error) {
        if (screenshotPath) await __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["default"].unlink(screenshotPath).catch(()=>undefined);
        return Response.json({
            error: error instanceof Error ? error.message : 'Registration submission failed.'
        }, {
            status: 500
        });
    }
}
}),"[project]/lib/server/mongodb.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "connectMongo",
    ()=>connectMongo
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__ = __turbopack_context__.i("[externals]/mongoose [external] (mongoose, cjs, [project]/node_modules/mongoose)");
var __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$seedPackages$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/server/seedPackages.ts [app-route] (ecmascript)");
;
;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/donor_registry';
const cache = /*TURBOPACK member replacement*/ __turbopack_context__.g.mongooseCache || (/*TURBOPACK member replacement*/ __turbopack_context__.g.mongooseCache = {
    promise: null
});
async function connectMongo() {
    if (__TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].connection.readyState === 1) return __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"];
    if (!cache.promise) {
        cache.promise = __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].connect(MONGODB_URI, {
            serverSelectionTimeoutMS: 5000
        }).then(async (connection)=>{
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$seedPackages$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["seedDefaultPackages"])();
            return connection;
        }).catch((error)=>{
            cache.promise = null;
            throw error;
        });
    }
    return cache.promise;
}
}),"[project]/server/mailer.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "sendRegistrationConfirmationEmail",
    ()=>sendRegistrationConfirmationEmail
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$nodemailer$2f$lib$2f$nodemailer$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/nodemailer/lib/nodemailer.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/config/appConfig.ts [app-route] (ecmascript)");
;
;
async function sendRegistrationConfirmationEmail(payload) {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || `"${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].brand.name}" <${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].brand.supportEmail}>`;
    if (!host || !user || !pass) {
        return {
            sent: false,
            note: `Confirmation summary recorded for ${payload.email} (configure SMTP in .env to enable live email dispatch).`
        };
    }
    try {
        const transporter = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$nodemailer$2f$lib$2f$nodemailer$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].createTransport({
            host,
            port,
            secure: port === 465,
            auth: {
                user,
                pass
            }
        });
        const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
        <h2 style="color: #0284c7; margin-top: 0;">${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].brand.name}</h2>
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
        <p style="font-size: 12px; color: #64748b;">${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].disclaimer}</p>
      </div>
    `;
        await transporter.sendMail({
            from,
            to: payload.email,
            subject: `${__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].brand.name} — Registration Received (${payload.registrationCode})`,
            html
        });
        return {
            sent: true,
            note: `Confirmation email sent to ${payload.email}.`
        };
    } catch (err) {
        console.error('Email send error:', err);
        return {
            sent: false,
            note: `Registration saved; email delivery to ${payload.email} pending.`
        };
    }
}
}),"[project]/server/models/schemas.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ContactMessageModel",
    ()=>ContactMessageModel,
    "HealthQuestionnaireModel",
    ()=>HealthQuestionnaireModel,
    "PackageModel",
    ()=>PackageModel,
    "PaymentModel",
    ()=>PaymentModel,
    "RegistrationModel",
    ()=>RegistrationModel
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__ = __turbopack_context__.i("[externals]/mongoose [external] (mongoose, cjs, [project]/node_modules/mongoose)");
;
// 1. Packages Collection (Seeded with Starter, Standard, Premium)
const packageSchema = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"]({
    slug: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    tagline: {
        type: String,
        required: true,
        trim: true
    },
    minSamples: {
        type: Number,
        required: true,
        min: 1
    },
    maxSamples: {
        type: Number,
        required: true,
        min: 1
    },
    defaultSamples: {
        type: Number,
        required: true,
        min: 1
    },
    registrationFee: {
        type: Number,
        required: true,
        min: 0
    },
    payoutPerSample: {
        type: Number,
        required: true,
        min: 0
    },
    isPopular: {
        type: Boolean,
        default: false
    },
    features: {
        type: [
            String
        ],
        default: []
    },
    displayOrder: {
        type: Number,
        default: 1
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    collection: 'packages',
    timestamps: true
});
// 2. Registrations Collection
// Review statuses in MongoDB Atlas / Compass:
// 'Payment Under Verification', 'Payment Verified', 'Payment Rejected', 'Approved', 'Rejected'
const registrationSchema = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"]({
    registrationCode: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    dateOfBirth: {
        type: Date,
        required: true
    },
    ageYears: {
        type: Number,
        required: true,
        min: 18,
        max: 60
    },
    city: {
        type: String,
        required: true,
        trim: true
    },
    state: {
        type: String,
        required: true,
        trim: true
    },
    heightCm: {
        type: Number,
        required: true,
        min: 120,
        max: 240
    },
    weightKg: {
        type: Number,
        required: true,
        min: 35,
        max: 200
    },
    bloodGroup: {
        type: String,
        required: true,
        enum: [
            'A+',
            'A-',
            'B+',
            'B-',
            'AB+',
            'AB-',
            'O+',
            'O-'
        ]
    },
    education: {
        type: String,
        required: true,
        trim: true
    },
    occupation: {
        type: String,
        required: true,
        trim: true
    },
    packageSlug: {
        type: String,
        required: true
    },
    packageName: {
        type: String,
        required: true
    },
    sampleCount: {
        type: Number,
        required: true,
        min: 1
    },
    // Donor Compensation (What donor earns)
    payoutPerSample: {
        type: Number,
        required: true,
        min: 0
    },
    estimatedDonorPayout: {
        type: Number,
        required: true,
        min: 0
    },
    // One-Time Registration Charge (What donor pays now)
    registrationFee: {
        type: Number,
        required: true,
        min: 0
    },
    gstRatePercent: {
        type: Number,
        required: true,
        min: 0
    },
    gstAmount: {
        type: Number,
        required: true,
        min: 0
    },
    totalRegistrationPaid: {
        type: Number,
        required: true,
        min: 1
    },
    status: {
        type: String,
        required: true,
        enum: [
            'Payment Under Verification',
            'Payment Verified',
            'Payment Rejected',
            'Approved',
            'Rejected'
        ],
        default: 'Payment Under Verification'
    },
    adminNotes: {
        type: String,
        default: ''
    }
}, {
    collection: 'registrations',
    timestamps: true
});
// 3. Health Questionnaires Collection
const healthQuestionnaireSchema = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"]({
    registrationId: {
        type: __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"].Types.ObjectId,
        ref: 'Registration',
        required: true,
        unique: true
    },
    medicalHistory: {
        type: String,
        required: true,
        trim: true
    },
    chronicConditions: {
        type: Boolean,
        default: false
    },
    currentMedications: {
        type: String,
        default: null
    },
    smokingStatus: {
        type: String,
        required: true,
        enum: [
            'never',
            'occasional',
            'regular'
        ]
    },
    alcoholStatus: {
        type: String,
        required: true,
        enum: [
            'none',
            'occasional',
            'heavy'
        ]
    },
    recreationalDrugUse: {
        type: Boolean,
        required: true,
        default: false
    },
    familyGeneticConditions: {
        type: Boolean,
        required: true,
        default: false
    },
    geneticConditionDetails: {
        type: String,
        default: null
    },
    recentHighRiskTravel: {
        type: Boolean,
        required: true,
        default: false
    },
    recentTravelDetails: {
        type: String,
        default: null
    },
    knownInfections: {
        type: Boolean,
        required: true,
        default: false
    },
    isEligible: {
        type: Boolean,
        required: true,
        default: true
    }
}, {
    collection: 'health_questionnaires',
    timestamps: true
});
// 4. Payments Collection (Unique Normalized Transaction ID / UTR)
const paymentSchema = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"]({
    registrationId: {
        type: __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"].Types.ObjectId,
        ref: 'Registration',
        required: true,
        unique: true
    },
    amount: {
        type: Number,
        required: true,
        min: 1
    },
    registrationFee: {
        type: Number,
        required: true,
        min: 0
    },
    gstAmount: {
        type: Number,
        required: true,
        min: 0
    },
    transactionId: {
        type: String,
        required: true,
        uppercase: true,
        trim: true,
        unique: true,
        index: true
    },
    screenshotPath: {
        type: String,
        required: true
    },
    status: {
        type: String,
        required: true,
        enum: [
            'Pending Verification',
            'Payment Verified',
            'Payment Rejected'
        ],
        default: 'Pending Verification'
    },
    verifiedAt: {
        type: Date,
        default: null
    }
}, {
    collection: 'payments',
    timestamps: true
});
// 5. Contact Messages Collection
const contactMessageSchema = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"]({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        default: null
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    }
}, {
    collection: 'contact_messages',
    timestamps: true
});
const PackageModel = __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].models.Package || __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].model('Package', packageSchema);
const RegistrationModel = __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].models.Registration || __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].model('Registration', registrationSchema);
const HealthQuestionnaireModel = __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].models.HealthQuestionnaire || __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].model('HealthQuestionnaire', healthQuestionnaireSchema);
const PaymentModel = __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].models.Payment || __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].model('Payment', paymentSchema);
const ContactMessageModel = __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].models.ContactMessage || __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].model('ContactMessage', contactMessageSchema);
}),"[project]/server/seedPackages.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "seedDefaultPackages",
    ()=>seedDefaultPackages
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/config/appConfig.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/server/models/schemas.ts [app-route] (ecmascript)");
;
;
async function seedDefaultPackages() {
    const sampleTiers = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$config$2f$appConfig$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["APP_CONFIG"].pricing.packages.filter((p)=>!p.isCustom);
    let upsertedCount = 0;
    for(let i = 0; i < sampleTiers.length; i += 1){
        const tier = sampleTiers[i];
        await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PackageModel"].findOneAndUpdate({
            slug: tier.slug
        }, {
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
                features: [
                    ...tier.features
                ],
                displayOrder: i + 1,
                isActive: true
            }
        }, {
            upsert: true,
            new: true
        });
        upsertedCount += 1;
    }
    return upsertedCount;
}
}),"[project]/src/config/appConfig.ts [app-route] (ecmascript)",((__turbopack_context__) => {


// ============================================================================
// SINGLE CENTRAL CONFIGURATION FILE
// Edit Brand Name, Age Limits, Registration Charge, Donor Payout Per Sample,
// GST, UPI ID, Payee Name, and Bank Account Details here.
// ============================================================================
__turbopack_context__.s([
    "APP_CONFIG",
    ()=>APP_CONFIG,
    "buildUpiDeepLink",
    ()=>buildUpiDeepLink,
    "calculatePriceBreakdown",
    ()=>calculatePriceBreakdown,
    "formatInr",
    ()=>formatInr
]);
const APP_CONFIG = {
    // 1. Brand & Contact Identity
    brand: {
        name: 'Genesis Donor Care',
        subtitle: 'Confidential Reproductive & Donor Registry',
        supportEmail: 'care@yourbrandname.in',
        supportPhone: '+91 98765 43210',
        workingHours: 'Mon – Sat, 9:00 AM – 6:30 PM IST',
        cityLocation: 'Accredited Cryo-Preservation Network, India'
    },
    // 2. Eligibility Rules (Configurable age range)
    eligibility: {
        minAge: 18,
        maxAge: 45,
        minHeightCm: 145,
        maxHeightCm: 220,
        minWeightKg: 45,
        maxWeightKg: 140
    },
    // 3. Manual UPI Payment Details (No Payment Gateway)
    payment: {
        payeeName: 'Genesis Donor Care',
        upiId: 'in3win@axl',
        currency: 'INR'
    },
    // 4. Donor Packages: Per-Plan Registration Charge (₹200 to ₹500) + Donor Payout
    pricing: {
        gstRatePercent: 18,
        packages: [
            {
                slug: 'starter',
                name: 'Starter',
                tagline: 'Donate 1–5 samples with lowest registration charge.',
                minSamples: 1,
                maxSamples: 5,
                defaultSamples: 3,
                registrationFeeInr: 200,
                payoutPerSampleInr: 2500,
                isPopular: false,
                features: [
                    'Donate 1 to 5 Approved Samples',
                    'Earn ₹2,500 Per Approved Sample',
                    'One-Time Registration Charge: ₹200 + GST',
                    'Free Fertility & Health Checkup at Clinic'
                ]
            },
            {
                slug: 'standard',
                name: 'Standard',
                tagline: 'Most chosen donor program with higher per-sample payout.',
                minSamples: 6,
                maxSamples: 15,
                defaultSamples: 10,
                registrationFeeInr: 300,
                payoutPerSampleInr: 3000,
                isPopular: true,
                features: [
                    'Donate 6 to 15 Approved Samples',
                    'Earn ₹3,000 Per Approved Sample',
                    'One-Time Registration Charge: ₹300 + GST',
                    'Free Complete Fertility & Blood Screening',
                    'Direct Bank / UPI Payout After Screening'
                ]
            },
            {
                slug: 'premium',
                name: 'Premium',
                tagline: 'High compensation rate for committed 16–30 sample donors.',
                minSamples: 16,
                maxSamples: 30,
                defaultSamples: 20,
                registrationFeeInr: 400,
                payoutPerSampleInr: 3500,
                isPopular: false,
                features: [
                    'Donate 16 to 30 Approved Samples',
                    'Highest Payout: ₹3,500 Per Approved Sample',
                    'One-Time Registration Charge: ₹400 + GST',
                    'Comprehensive Wellness & Genetic Report',
                    'Dedicated Donor Coordinator'
                ]
            },
            {
                slug: 'custom',
                name: 'Custom',
                tagline: 'Enter any custom quantity up to 60 samples.',
                minSamples: 1,
                maxSamples: 60,
                defaultSamples: 8,
                registrationFeeInr: 500,
                payoutPerSampleInr: 3000,
                isPopular: false,
                isCustom: true,
                features: [
                    'Choose Custom Sample Quantity (1–60)',
                    'Earn ₹3,000 Per Approved Sample',
                    'One-Time Registration Charge: ₹500 + GST',
                    'Flexible Multi-Visit Donation Schedule'
                ]
            }
        ]
    },
    // 5. Mandatory Legal & Medical Disclaimer
    disclaimer: 'Eligibility is subject to medical screening and applicable laws. All donor information is kept confidential.'
};
function calculatePriceBreakdown(pkg, rawSampleCount) {
    const sampleCount = Math.max(pkg.minSamples, Math.min(pkg.maxSamples, Math.floor(Number.isFinite(rawSampleCount) ? rawSampleCount : pkg.defaultSamples)));
    // What the donor EARNS / RECEIVES
    const payoutPerSample = pkg.payoutPerSampleInr;
    const estimatedDonorPayout = payoutPerSample * sampleCount;
    // What the donor PAYS now (Registration Charge ONLY + GST)
    const registrationFee = pkg.registrationFeeInr;
    const gstRatePercent = APP_CONFIG.pricing.gstRatePercent;
    const gstAmount = Math.round(registrationFee * (gstRatePercent / 100));
    const totalRegistrationPayable = registrationFee + gstAmount;
    return {
        sampleCount,
        payoutPerSample,
        estimatedDonorPayout,
        registrationFee,
        gstRatePercent,
        gstAmount,
        totalRegistrationPayable
    };
}
function formatInr(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
}
function buildUpiDeepLink(totalAmount, registrationCode) {
    const pa = encodeURIComponent(APP_CONFIG.payment.upiId);
    const pn = encodeURIComponent(APP_CONFIG.payment.payeeName);
    const am = totalAmount.toFixed(2);
    const cu = encodeURIComponent(APP_CONFIG.payment.currency);
    const tn = encodeURIComponent(`Donor Reg ${registrationCode}`);
    return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=${cu}&tn=${tn}`;
}
})]})(),"[externals]/child_process [external] (child_process, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("child_process", () => require("child_process"));

module.exports = mod;
}),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/dns [external] (dns, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("dns", () => require("dns"));

module.exports = mod;
}),"[externals]/events [external] (events, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),"[externals]/fs [external] (fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),"[externals]/http [external] (http, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),"[externals]/https [external] (https, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),"[externals]/net [external] (net, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/node:fs/promises [external] (node:fs/promises, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs/promises", () => require("node:fs/promises"));

module.exports = mod;
}),"[externals]/node:path [external] (node:path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/os [external] (os, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),"[externals]/stream [external] (stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),"[externals]/tls [external] (tls, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),"[externals]/url [external] (url, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),"[externals]/util [external] (util, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),"[externals]/zlib [external] (zlib, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0mu5_4ly_eq--._.js.map