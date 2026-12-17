module.exports=["[project]/app/api/registrations/progress/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST,
    "runtime",
    ()=>runtime
]);
(()=>{
    const e = new Error("Cannot find module '../../../../../server/models/schemas'");
    e.code = 'MODULE_NOT_FOUND';
    throw e;
})();
(()=>{
    const e = new Error("Cannot find module '../../../../../lib/server/mongodb'");
    e.code = 'MODULE_NOT_FOUND';
    throw e;
})();
;
;
const runtime = 'nodejs';
const STEP_NAMES = {
    1: 'Basic Details',
    2: 'Select Package',
    3: 'UPI Payment'
};
async function POST(request) {
    try {
        await connectMongo();
        const payload = await request.json();
        const registrationUuid = String(payload.registrationUuid || '').trim();
        const registrationCode = String(payload.registrationCode || '').trim();
        const currentStep = Number(payload.currentStep);
        if (!registrationUuid || !registrationCode) {
            return Response.json({
                error: 'Registration identifiers are required.'
            }, {
                status: 400
            });
        }
        if (!Number.isInteger(currentStep) || currentStep < 1 || currentStep > 3) {
            return Response.json({
                error: 'Invalid registration step.'
            }, {
                status: 400
            });
        }
        const submitted = payload.status === 'Submitted';
        const existing = await RegistrationProgressModel.findOne({
            registrationUuid
        }).lean();
        const maxStepReached = Math.max(currentStep, existing ? Number(existing.maxStepReached) : 1);
        await RegistrationProgressModel.findOneAndUpdate({
            registrationUuid
        }, {
            $set: {
                registrationCode,
                fullName: String(payload.fullName || '').trim(),
                email: String(payload.email || '').trim().toLowerCase(),
                phone: String(payload.phone || '').trim(),
                currentStep,
                maxStepReached,
                stepName: STEP_NAMES[currentStep],
                status: submitted ? 'Submitted' : 'In Progress'
            }
        }, {
            upsert: true,
            new: true,
            setDefaultsOnInsert: true
        });
        return Response.json({
            ok: true,
            currentStep,
            stepName: STEP_NAMES[currentStep]
        });
    } catch (error) {
        return Response.json({
            error: error instanceof Error ? error.message : 'Unable to save registration progress.'
        }, {
            status: 500
        });
    }
}
}),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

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

//# sourceMappingURL=%5Broot-of-the-server%5D__0_9ygujgba2pa._.js.map