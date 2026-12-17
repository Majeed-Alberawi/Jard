module.exports=[(()=>{"use strict";return["[project]/src/app/api/videos/[id]/notes/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "GET",
    ()=>GET,
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/user.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$same$2d$origin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/same-origin.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2d$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/api-schemas.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/state.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/videos.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const dynamic = "force-dynamic";
async function GET(_, ctx) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getCurrentUser"])();
    const id = Number((await ctx.params).id);
    if (!Number.isInteger(id)) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "bad_request"
    }, {
        status: 400
    });
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listNotes"])(id));
}
async function POST(req, ctx) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$same$2d$origin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isSameOriginJson"])(req)) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "forbidden"
    }, {
        status: 403
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getCurrentUser"])();
    const id = Number((await ctx.params).id);
    const body = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$api$2d$schemas$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["noteSchema"].safeParse(await req.json().catch(()=>null));
    if (!Number.isInteger(id) || !body.success) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "bad_request"
    }, {
        status: 400
    });
    if (!await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getVideo"])(id)) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "not_found"
    }, {
        status: 404
    });
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addNote"])(id, body.data.body, body.data.timestampSec ?? null), {
        status: 201
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/db/client.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "DB_PATH",
    ()=>DB_PATH,
    "Db",
    ()=>Db,
    "Statement",
    ()=>Statement,
    "sqlite",
    ()=>sqlite
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f40$libsql$2f$client__$5b$external$5d$__$2840$libsql$2f$client$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f40$libsql$2f$client$29$__ = __turbopack_context__.i("[externals]/@libsql/client [external] (@libsql/client, esm_import, [project]/node_modules/@libsql/client)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f40$libsql$2f$client__$5b$external$5d$__$2840$libsql$2f$client$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f40$libsql$2f$client$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f40$libsql$2f$client__$5b$external$5d$__$2840$libsql$2f$client$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f40$libsql$2f$client$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
const DB_PATH = process.env.JARD_DB ?? __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(process.cwd(), "data", "jard.db");
const REMOTE = process.env.TURSO_URL && !process.env.JARD_DB ? process.env.TURSO_URL : null;
const norm = (v)=>v === undefined ? null : typeof v === "boolean" ? v ? 1 : 0 : v;
/** better-sqlite3 style call args: `(a, b)` positional or `({name: v})` named. */ function toArgs(a) {
    if (a.length === 1 && a[0] !== null && typeof a[0] === "object" && !Array.isArray(a[0]) && !(a[0] instanceof ArrayBuffer)) {
        return Object.fromEntries(Object.entries(a[0]).map(([k, v])=>[
                k,
                norm(v)
            ]));
    }
    return a.map(norm);
}
class Statement {
    ex;
    sql;
    constructor(ex, sql){
        this.ex = ex;
        this.sql = sql;
    }
    async rows(a) {
        const rs = await this.ex.execute({
            sql: this.sql,
            args: toArgs(a)
        });
        const rows = rs.rows.map((r)=>Object.fromEntries(rs.columns.map((c, i)=>[
                    c,
                    r[i]
                ])));
        return {
            rows,
            changes: rs.rowsAffected,
            lastId: Number(rs.lastInsertRowid ?? 0)
        };
    }
    async all(...a) {
        return (await this.rows(a)).rows;
    }
    async get(...a) {
        return (await this.rows(a)).rows[0];
    }
    async run(...a) {
        const r = await this.rows(a);
        return {
            changes: r.changes,
            lastInsertRowid: r.lastId
        };
    }
}
class Db {
    ex;
    client;
    constructor(ex, client){
        this.ex = ex;
        this.client = client;
    }
    prepare(sql) {
        return new Statement(this.ex, sql);
    }
    /** Run several `;`-separated statements (DDL). */ async exec(sql) {
        await this.client.executeMultiple(sql);
    }
    /** Atomic read/write block. Roll back if `fn` throws. Use the `Db` it receives, not the outer one. */ async transaction(fn) {
        const tx = await this.client.transaction("write");
        try {
            const out = await fn(new Db(tx, this.client));
            await tx.commit();
            return out;
        } catch (e) {
            await tx.rollback().catch(()=>{});
            throw e;
        } finally{
            tx.close();
        }
    }
}
function open() {
    let url = REMOTE;
    if (!url) {
        if (!__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].existsSync(/*turbopackIgnore: true*/ DB_PATH)) {
            throw new Error(`Database not found at ${DB_PATH}. Run: npm run seed (or set TURSO_URL and TURSO_TOKEN)`);
        }
        url = `file:${DB_PATH}`;
    }
    const client = (0, __TURBOPACK__imported__module__$5b$externals$5d2f40$libsql$2f$client__$5b$external$5d$__$2840$libsql$2f$client$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f40$libsql$2f$client$29$__["createClient"])({
        url,
        authToken: REMOTE ? process.env.TURSO_TOKEN : undefined
    });
    return new Db(client, client);
}
function sqlite() {
    const g = globalThis;
    return g.__jardDb ??= open();
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/lib/api-schemas.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "noteSchema",
    ()=>noteSchema,
    "reminderPatchSchema",
    ()=>reminderPatchSchema,
    "reminderSchema",
    ()=>reminderSchema,
    "settingsSchema",
    ()=>settingsSchema,
    "statePatchSchema",
    ()=>statePatchSchema,
    "subscribeSchema",
    ()=>subscribeSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .object>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .enum>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .number>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .string>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .boolean>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$push$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/push-endpoints.ts [app-route] (ecmascript)");
;
;
const statePatchSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    status: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        "unsorted",
        "assigned",
        "in_progress",
        "done",
        "to_repeat"
    ]),
    importance: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(5).nullable(),
    coreIdea: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().max(500).nullable(),
    trackOverride: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().positive().nullable(),
    needsReview: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean(),
    nextReviewAt: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().datetime().nullable()
}).partial().strict();
const noteSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    body: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().trim().min(1).max(5000),
    timestampSec: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().min(0).max(86400).nullable().optional()
});
const settingsSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    dailyGoalMin: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(600),
    activeDayMin: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(120),
    timeZone: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().refine((z)=>{
        try {
            new Intl.DateTimeFormat("en", {
                timeZone: z
            });
            return true;
        } catch  {
            return false;
        }
    }, "bad time zone"),
    reminderEmail: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().email().max(200).nullable()
}).partial().strict();
const hhmm = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const reminderSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    kind: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        "study",
        "review",
        "streak"
    ]),
    timeLocal: hhmm,
    daysMask: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int().min(1).max(127),
    channel: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
        "push",
        "email"
    ]),
    enabled: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$boolean$3e$__["z"].boolean()
});
const reminderPatchSchema = reminderSchema.partial().strict();
const subscribeSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    endpoint: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().url().max(1000).refine(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$push$2d$endpoints$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isAllowedPushEndpoint"], "unsupported push service"),
    keys: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        p256dh: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(10).max(300),
        auth: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().min(10).max(100)
    })
});
}),"[project]/src/lib/push-endpoints.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "isAllowedPushEndpoint",
    ()=>isAllowedPushEndpoint
]);
/** Push services browsers actually use. The server only ever sends to these (blocks SSRF via a crafted endpoint). */ const ALLOWED = [
    /^fcm\.googleapis\.com$/,
    /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/,
    /^([a-z0-9-]+\.)*push\.apple\.com$/,
    /^([a-z0-9-]+\.)*notify\.windows\.com$/
];
function isAllowedPushEndpoint(endpoint) {
    try {
        const u = new URL(endpoint);
        if (u.protocol !== "https:" || u.username || u.password || u.port && u.port !== "443") return false;
        const host = u.hostname.toLowerCase().replace(/\.$/, "");
        return ALLOWED.some((r)=>r.test(host));
    } catch  {
        return false;
    }
}
}),"[project]/src/lib/review.ts [app-route] (ecmascript)",((__turbopack_context__) => {


/** Spaced-repetition schedule: 1, 7, 30, 90 days. Pure logic, no I/O. */ __turbopack_context__.s([
    "INTERVALS",
    ()=>INTERVALS,
    "addDaysISO",
    ()=>addDaysISO,
    "nextStep",
    ()=>nextStep
]);
const INTERVALS = [
    1,
    7,
    30,
    90
];
function nextStep(currentDays, remembered) {
    if (!remembered) return {
        days: INTERVALS[0]
    };
    const i = INTERVALS.findIndex((d)=>d === currentDays);
    if (i < 0) return {
        days: INTERVALS[0]
    };
    return {
        days: i >= INTERVALS.length - 1 ? null : INTERVALS[i + 1]
    };
}
const addDaysISO = (from, days)=>new Date(from.getTime() + days * 86_400_000).toISOString();
}),"[project]/src/lib/stats.ts [app-route] (ecmascript)",((__turbopack_context__) => {


/** Pure logic: day keys, streaks, progress. Everything time-zone aware via Intl (no extra deps). */ __turbopack_context__.s([
    "activeDaysFrom",
    ()=>activeDaysFrom,
    "addDays",
    ()=>addDays,
    "computeStreaks",
    ()=>computeStreaks,
    "dayKey",
    ()=>dayKey,
    "pct",
    ()=>pct
]);
function dayKey(d, timeZone) {
    // en-CA formats as YYYY-MM-DD
    return new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(d);
}
function addDays(key, n) {
    const [y, m, d] = key.split("-").map(Number);
    const t = new Date(Date.UTC(y, m - 1, d + n));
    return t.toISOString().slice(0, 10);
}
function computeStreaks(activeDays, today) {
    const set = new Set(activeDays);
    let current = 0;
    let cursor = set.has(today) ? today : addDays(today, -1);
    while(set.has(cursor)){
        current++;
        cursor = addDays(cursor, -1);
    }
    const sorted = [
        ...set
    ].sort();
    let longest = 0;
    let run = 0;
    let prev = null;
    for (const k of sorted){
        run = prev && addDays(prev, 1) === k ? run + 1 : 1;
        longest = Math.max(longest, run);
        prev = k;
    }
    return {
        current,
        longest,
        total: set.size
    };
}
const activeDaysFrom = (rows, minMinutes)=>rows.filter((r)=>r.seconds >= minMinutes * 60).map((r)=>r.date);
function pct(part, whole) {
    return whole > 0 ? Math.min(100, Math.round(part / whole * 100)) : 0;
}
}),"[project]/src/server/repo/state.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "addNote",
    ()=>addNote,
    "deleteNote",
    ()=>deleteNote,
    "getRaw",
    ()=>getRaw,
    "getReminderEmail",
    ()=>getReminderEmail,
    "getSettings",
    ()=>getSettings,
    "getTimeZoneSetting",
    ()=>getTimeZoneSetting,
    "listNotes",
    ()=>listNotes,
    "patchState",
    ()=>patchState,
    "setSettings",
    ()=>setSettings,
    "updateNote",
    ()=>updateNote
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/stats.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/review.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
const COL = {
    status: "status",
    importance: "importance",
    coreIdea: "core_idea",
    trackOverride: "track_override",
    needsReview: "needs_review",
    nextReviewAt: "next_review_at"
};
async function patchState(videoId, patch, timeZone, now = new Date()) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().transaction(async (db)=>{
        await db.prepare("INSERT OR IGNORE INTO user_video_state(video_id) VALUES(?)").run(videoId);
        const sets = [];
        const params = {
            id: videoId
        };
        for (const k of Object.keys(patch)){
            const v = patch[k];
            if (v === undefined) continue;
            sets.push(`${COL[k]} = @${k}`);
            params[k] = typeof v === "boolean" ? v ? 1 : 0 : v;
        }
        if (patch.status === "done") {
            const row = await db.prepare("SELECT completed_at FROM user_video_state WHERE video_id=?").get(videoId);
            if (!row.completed_at) {
                sets.push("completed_at = @now");
                params.now = now.toISOString();
                await db.prepare("INSERT INTO daily_activity(date, items_done) VALUES(?,1) ON CONFLICT(date) DO UPDATE SET items_done = items_done + 1").run((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(now, timeZone));
            }
        } else if (patch.status) {
            sets.push("completed_at = NULL");
        }
        if (patch.needsReview === true && patch.status === undefined) sets.push("status = 'to_repeat'");
        if (sets.length) await db.prepare(`UPDATE user_video_state SET ${sets.join(", ")} WHERE video_id=@id`).run(params);
        await syncReviewQueue(db, videoId, patch, now);
    });
}
const mapNote = (r)=>({
        id: r.id,
        videoId: r.video_id,
        body: r.body,
        timestampSec: r.timestamp_sec ?? null,
        createdAt: r.created_at
    });
const listNotes = async (videoId)=>(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT * FROM notes WHERE video_id=? ORDER BY COALESCE(timestamp_sec, 1e9), id").all(videoId)).map(mapNote);
async function addNote(videoId, body, timestampSec, now = new Date()) {
    const iso = now.toISOString();
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("INSERT INTO notes(video_id, body, timestamp_sec, created_at, updated_at) VALUES(?,?,?,?,?)").run(videoId, body, timestampSec, iso, iso);
    return mapNote(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT * FROM notes WHERE id=?").get(r.lastInsertRowid));
}
async function updateNote(id, body, now = new Date()) {
    return (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("UPDATE notes SET body=?, updated_at=? WHERE id=?").run(body, now.toISOString(), id)).changes > 0;
}
const deleteNote = async (id)=>(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("DELETE FROM notes WHERE id=?").run(id)).changes > 0;
async function getSettings() {
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT key, value FROM settings").all();
    const m = Object.fromEntries(rows.map((r)=>[
            r.key,
            r.value
        ]));
    return {
        dailyGoalMin: Number(m.daily_goal_min ?? 30),
        activeDayMin: Number(m.active_day_min ?? 5)
    };
}
const getRaw = async (key)=>(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT value FROM settings WHERE key=?").get(key))?.value ?? null;
const getReminderEmail = ()=>getRaw("reminder_email");
const getTimeZoneSetting = ()=>getRaw("time_zone");
async function setSettings(p) {
    const up = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value");
    if (p.dailyGoalMin != null) await up.run("daily_goal_min", String(p.dailyGoalMin));
    if (p.activeDayMin != null) await up.run("active_day_min", String(p.activeDayMin));
    if (p.timeZone) await up.run("time_zone", p.timeZone);
    if (p.reminderEmail !== undefined) {
        if (p.reminderEmail) await up.run("reminder_email", p.reminderEmail);
        else await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("DELETE FROM settings WHERE key='reminder_email'").run();
    }
}
/** Keep review_queue in step with the needs-repeat flag and the chosen review date. */ async function syncReviewQueue(db, videoId, patch, now) {
    const open = await db.prepare("SELECT id FROM review_queue WHERE video_id=? AND done_at IS NULL").get(videoId);
    if (patch.needsReview === false) {
        await db.prepare("DELETE FROM review_queue WHERE video_id=? AND done_at IS NULL").run(videoId);
        await db.prepare("UPDATE user_video_state SET next_review_at=NULL WHERE video_id=?").run(videoId);
        return;
    }
    const flagged = patch.needsReview === true || (await db.prepare("SELECT needs_review n FROM user_video_state WHERE video_id=?").get(videoId)).n === 1;
    if (!flagged) return;
    if (!open) {
        const due = patch.nextReviewAt ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDaysISO"])(now, 1);
        await db.prepare("INSERT INTO review_queue(video_id, due_at, interval_days) VALUES(?,?,1)").run(videoId, due);
        await db.prepare("UPDATE user_video_state SET next_review_at=? WHERE video_id=?").run(due, videoId);
    } else if (patch.nextReviewAt) {
        await db.prepare("UPDATE review_queue SET due_at=? WHERE id=?").run(patch.nextReviewAt, open.id);
    }
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/repo/videos.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "filterOptions",
    ()=>filterOptions,
    "ftsQuery",
    ()=>ftsQuery,
    "getVideo",
    ()=>getVideo,
    "lastOpened",
    ()=>lastOpened,
    "listVideos",
    ()=>listVideos,
    "savePosition",
    ()=>savePosition
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/stats.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const FROM = `
  SELECT v.id, v.youtube_id, v.title, v.series_id, s.title AS series_title, v.episode_label,
         t.id AS track_id, t.name AS track, v.duration_min, i.name AS importance, i.rank AS importance_rank,
         v.is_central, v.listen_in_gaps, v.approx_year, v.published_at, v.stage, v.note, v.content_type, v.core_idea AS inv_core_idea,
         COALESCE(u.status,'unsorted') AS status, u.importance AS user_importance,
         u.core_idea AS user_core_idea, COALESCE(u.position_sec,0) AS position_sec,
         COALESCE(u.needs_review,0) AS needs_review, u.last_opened_at, u.next_review_at
  FROM videos v
  LEFT JOIN series s ON s.id = v.series_id
  LEFT JOIN user_video_state u ON u.video_id = v.id
  LEFT JOIN tracks t ON t.id = COALESCE(u.track_override, v.track_id)
  LEFT JOIN importance_levels i ON i.id = v.importance_id`;
function map(r) {
    return {
        id: r.id,
        youtubeId: r.youtube_id,
        title: r.title,
        seriesId: r.series_id ?? null,
        seriesTitle: r.series_title ?? null,
        episodeLabel: r.episode_label ?? null,
        trackId: r.track_id ?? null,
        track: r.track ?? null,
        durationMin: r.duration_min ?? null,
        importance: r.importance ?? null,
        importanceRank: r.importance_rank ?? null,
        isCentral: !!r.is_central,
        listenInGaps: !!r.listen_in_gaps,
        approxYear: r.approx_year ?? null,
        publishedAt: r.published_at ?? null,
        stage: r.stage ?? null,
        status: r.status,
        userImportance: r.user_importance ?? null,
        coreIdea: r.user_core_idea ?? r.inv_core_idea ?? null,
        positionSec: r.position_sec,
        needsReview: !!r.needs_review,
        lastOpenedAt: r.last_opened_at ?? null
    };
}
function ftsQuery(q) {
    const tokens = q.split(/[\s"'*():^-]+/u).filter(Boolean);
    if (!tokens.length) return null;
    return tokens.map((t)=>`"${t}"*`).join(" ");
}
async function listVideos(f) {
    const where = [];
    const params = {};
    const fts = f.q ? ftsQuery(f.q) : null;
    if (fts) {
        where.push("v.id IN (SELECT rowid FROM video_fts WHERE video_fts MATCH @fts)");
        params.fts = fts;
    }
    const add = (clause, key, val)=>{
        where.push(clause);
        if (key) params[key] = val;
    };
    if (f.track) add("t.id = @track", "track", f.track);
    if (f.series) add("v.series_id = @series", "series", f.series);
    if (f.year) add("v.approx_year = @year", "year", f.year);
    if (f.stage) add("v.stage = @stage", "stage", f.stage);
    if (f.status) add("COALESCE(u.status,'unsorted') = @status", "status", f.status);
    if (f.noListen) add("COALESCE(t.name, '') <> 'استماع'");
    if (f.scope) add(`COALESCE(u.status,'unsorted') ${f.scope === "done" ? "=" : "<>"} 'done'`);
    if (f.importance) add("u.importance = @imp", "imp", f.importance);
    if (f.central) add("v.is_central = 1");
    if (f.needsReview) add("COALESCE(u.needs_review,0) = 1");
    if (f.tag) add("v.id IN (SELECT video_id FROM video_tags WHERE tag_id = @tag)", "tag", f.tag);
    if (f.minDur != null) add("v.duration_min >= @minDur", "minDur", f.minDur);
    if (f.maxDur != null) add("v.duration_min <= @maxDur", "maxDur", f.maxDur);
    // Base order: chronological, oldest first; then series episode order; then id.
    const sql = `${FROM} ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY v.approx_year ASC, v.series_id ASC, v.episode_label ASC, v.id ASC`;
    return (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare(sql).all(params)).map(map);
}
async function getVideo(id) {
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    const r = await db.prepare(`${FROM} WHERE v.id = ?`).get(id);
    if (!r) return null;
    const tags = await db.prepare("SELECT g.name FROM video_tags vt JOIN tags g ON g.id = vt.tag_id WHERE vt.video_id = ?").all(id);
    // Neighbours in the same chronological ordering used by the library.
    const ids = (await db.prepare("SELECT id FROM videos ORDER BY approx_year ASC, series_id ASC, episode_label ASC, id ASC").all()).map((x)=>x.id);
    const idx = ids.indexOf(id);
    const watch = await db.prepare("SELECT watch_url FROM videos WHERE id = ?").get(id);
    return {
        ...map(r),
        watchUrl: watch.watch_url,
        note: r.note ?? null,
        contentType: r.content_type ?? null,
        tags: tags.map((t)=>t.name),
        prevId: idx > 0 ? ids[idx - 1] : null,
        nextReviewAt: r.next_review_at ?? null,
        nextId: idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null
    };
}
async function filterOptions() {
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    return {
        tracks: await db.prepare("SELECT id, name FROM tracks ORDER BY sort_order").all(),
        series: (await db.prepare("SELECT id, title, is_central FROM series WHERE id IN (SELECT DISTINCT series_id FROM videos WHERE series_id IS NOT NULL) ORDER BY is_central DESC, title").all()).map((s)=>({
                id: s.id,
                title: s.title,
                isCentral: !!s.is_central
            })),
        years: (await db.prepare("SELECT DISTINCT approx_year y FROM videos WHERE approx_year IS NOT NULL ORDER BY y").all()).map((r)=>r.y),
        tags: await db.prepare("SELECT id, name FROM tags ORDER BY name").all()
    };
}
async function savePosition(videoId, positionSec, deltaSec = 0, timeZone = "Europe/Istanbul", now = new Date()) {
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    const delta = Math.max(0, Math.min(600, Math.floor(deltaSec)));
    if (delta > 0) await recordStudy(videoId, delta, timeZone, now);
    await db.prepare(`INSERT INTO user_video_state(video_id, status, position_sec, last_opened_at)
       VALUES(@id, 'in_progress', @pos, @now)
       ON CONFLICT(video_id) DO UPDATE SET
         position_sec = @pos, last_opened_at = @now,
         status = CASE WHEN status IN ('unsorted','assigned') THEN 'in_progress' ELSE status END`).run({
        id: videoId,
        pos: Math.max(0, positionSec),
        now: now.toISOString()
    });
}
async function lastOpened() {
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare(`${FROM} WHERE u.last_opened_at IS NOT NULL ORDER BY u.last_opened_at DESC LIMIT 1`).get();
    return r ? map(r) : null;
}
/** Add watched seconds: extends the open session (same video, touched < 2 min ago) or starts a new one; updates daily_activity. */ async function recordStudy(videoId, delta, timeZone, now) {
    const iso = now.toISOString();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().transaction(async (db)=>{
        const open = await db.prepare("SELECT id, ended_at FROM study_sessions WHERE video_id=? ORDER BY id DESC LIMIT 1").get(videoId);
        const fresh = open?.ended_at && now.getTime() - new Date(open.ended_at).getTime() < 120_000;
        if (open && fresh) await db.prepare("UPDATE study_sessions SET seconds=seconds+?, ended_at=? WHERE id=?").run(delta, iso, open.id);
        else await db.prepare("INSERT INTO study_sessions(started_at, ended_at, seconds, video_id, kind) VALUES(?,?,?,?, 'watch')").run(iso, iso, delta, videoId);
        await db.prepare("INSERT INTO daily_activity(date, seconds) VALUES(?,?) ON CONFLICT(date) DO UPDATE SET seconds = seconds + excluded.seconds").run((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(now, timeZone), delta);
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/same-origin.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "isSameOriginJson",
    ()=>isSameOriginJson
]);
;
function isSameOriginJson(req) {
    const site = req.headers.get("sec-fetch-site");
    if (site && site !== "same-origin" && site !== "none") return false;
    const origin = req.headers.get("origin");
    if (origin) {
        try {
            if (new URL(origin).host !== req.headers.get("host")) return false;
        } catch  {
            return false;
        }
    }
    return (req.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json");
}
}),"[project]/src/server/user.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "getCurrentUser",
    ()=>getCurrentUser
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/state.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
async function getCurrentUser() {
    return {
        id: 1,
        timeZone: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getTimeZoneSetting"])() ?? process.env.JARD_TZ ?? "Europe/Istanbul"
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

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
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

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
}),"[externals]/node:fs [external] (node:fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs", () => require("node:fs"));

module.exports = mod;
}),"[externals]/node:path [external] (node:path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__0u4aqf66zti4h._.js.map