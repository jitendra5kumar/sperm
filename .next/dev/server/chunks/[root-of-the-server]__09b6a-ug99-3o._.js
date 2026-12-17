module.exports=[(()=>{"use strict";return["[project]/app/api/admin/registrations/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "GET",
    ()=>GET,
    "runtime",
    ()=>runtime
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/server/models/schemas.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server/mongodb.ts [app-route] (ecmascript)");
;
;
const runtime = 'nodejs';
async function GET(request) {
    const adminKey = process.env.ADMIN_DASHBOARD_KEY;
    const suppliedKey = request.headers.get('x-admin-key');
    if (!adminKey) {
        return Response.json({
            error: 'Admin dashboard is not configured. Set ADMIN_DASHBOARD_KEY.'
        }, {
            status: 503
        });
    }
    if (!suppliedKey || suppliedKey !== adminKey) {
        return Response.json({
            error: 'Unauthorized.'
        }, {
            status: 401
        });
    }
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$mongodb$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["connectMongo"])();
        const registrations = await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["RegistrationModel"].find({}).sort({
            createdAt: -1
        }).lean();
        const payments = await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["PaymentModel"].find({}).select('registrationId transactionId amount status').lean();
        const progressRecords = await __TURBOPACK__imported__module__$5b$project$5d2f$server$2f$models$2f$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["RegistrationProgressModel"].find({}).sort({
            updatedAt: -1
        }).lean();
        const paymentByRegistration = new Map(payments.map((payment)=>[
                String(payment.registrationId),
                payment
            ]));
        const orders = registrations.map((registration)=>{
            const payment = paymentByRegistration.get(String(registration._id));
            const progress = progressRecords.find((item)=>item.registrationCode === registration.registrationCode);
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
                currentStep: progress?.currentStep || 3,
                maxStepReached: progress?.maxStepReached || 3,
                stepName: progress?.stepName || 'UPI Payment',
                progressStatus: progress?.status || 'Submitted'
            };
        });
        return Response.json({
            orders,
            activeUsers: progressRecords.filter((item)=>item.status !== 'Submitted').map((item)=>({
                    registrationUuid: item.registrationUuid,
                    registrationCode: item.registrationCode,
                    fullName: item.fullName,
                    email: item.email,
                    phone: item.phone,
                    currentStep: item.currentStep,
                    maxStepReached: item.maxStepReached,
                    stepName: item.stepName,
                    progressStatus: item.status,
                    updatedAt: item.updatedAt
                })),
            summary: {
                total: orders.length,
                inProgress: progressRecords.filter((item)=>item.status !== 'Submitted').length,
                underVerification: orders.filter((order)=>order.registrationStatus === 'Payment Under Verification').length,
                approved: orders.filter((order)=>order.registrationStatus === 'Approved').length,
                paymentRejected: orders.filter((order)=>order.paymentStatus === 'Payment Rejected').length
            }
        });
    } catch (error) {
        return Response.json({
            error: error instanceof Error ? error.message : 'Unable to load orders.'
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
    ()=>RegistrationModel,
    "RegistrationProgressModel",
    ()=>RegistrationProgressModel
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
        default: null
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
// 5. Registration Progress Collection
const registrationProgressSchema = new __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["Schema"]({
    registrationUuid: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    registrationCode: {
        type: String,
        required: true,
        trim: true
    },
    fullName: {
        type: String,
        default: '',
        trim: true
    },
    email: {
        type: String,
        default: '',
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        default: '',
        trim: true
    },
    currentStep: {
        type: Number,
        required: true,
        min: 1,
        max: 3
    },
    maxStepReached: {
        type: Number,
        required: true,
        min: 1,
        max: 3
    },
    stepName: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        required: true,
        enum: [
            'In Progress',
            'Submitted'
        ],
        default: 'In Progress'
    }
}, {
    collection: 'registration_progress',
    timestamps: true
});
// 6. Contact Messages Collection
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
const RegistrationProgressModel = __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].models.RegistrationProgress || __TURBOPACK__imported__module__$5b$externals$5d2f$mongoose__$5b$external$5d$__$28$mongoose$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$mongoose$29$__["default"].model('RegistrationProgress', registrationProgressSchema);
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
})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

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
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__09b6a-ug99-3o._.js.map