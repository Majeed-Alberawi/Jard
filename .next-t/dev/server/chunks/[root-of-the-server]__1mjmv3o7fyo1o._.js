module.exports=[(()=>{"use strict";return["[project]/src/app/api/import/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "POST",
    ()=>POST,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/user.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$same$2d$origin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/same-origin.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$transfer$2d$schema$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/transfer-schema.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$transfer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/transfer.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$transfer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$transfer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
const dynamic = "force-dynamic";
const MAX = 25 * 1024 * 1024;
async function POST(req) {
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$same$2d$origin$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isSameOriginJson"])(req)) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "forbidden"
    }, {
        status: 403
    });
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getCurrentUser"])();
    if (Number(req.headers.get("content-length") ?? 0) > MAX) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "too_large"
    }, {
        status: 413
    });
    const text = await req.text();
    if (text.length > MAX) return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: "too_large"
    }, {
        status: 413
    });
    let json;
    try {
        json = JSON.parse(text);
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "bad_json"
        }, {
            status: 400
        });
    }
    const p = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$transfer$2d$schema$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["backupSchema"].safeParse(json);
    if (!p.success) {
        const detail = p.error.issues.slice(0, 3).map((i)=>`${i.path.join(".")}: ${i.message}`);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "invalid_backup",
            detail
        }, {
            status: 400
        });
    }
    const previous = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$transfer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["exportAll"])(); // returned so the client can offer an undo download
    const counts = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$transfer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["importAll"])(p.data);
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        ok: true,
        counts,
        previous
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
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/lib/csv.ts [app-route] (ecmascript)",((__turbopack_context__) => {


/** CSV for Excel/Sheets: UTF-8 BOM, quoted cells, and a guard against spreadsheet formula injection. */ __turbopack_context__.s([
    "csvCell",
    ()=>csvCell,
    "toCsv",
    ()=>toCsv
]);
function csvCell(v) {
    if (v === null || v === undefined) return "";
    let s = String(v);
    // Neutralise cells that spreadsheets would execute as formulas (=, +, -, @); plain numbers pass through.
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function toCsv(rows, columns) {
    const head = columns.map((c)=>csvCell(c.header)).join(",");
    const body = rows.map((r)=>columns.map((c)=>csvCell(r[c.key])).join(","));
    return "﻿" + [
        head,
        ...body
    ].join("\r\n") + "\r\n";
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
}),"[project]/src/lib/transfer-schema.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "backupSchema",
    ()=>backupSchema
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .string>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .number>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .object>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .literal>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .array>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__ = __turbopack_context__.i("[project]/node_modules/zod/v4/classic/external.js [app-route] (ecmascript) <export * as z .enum>");
;
const iso = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(40);
const int = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().int();
const backupSchema = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
    app: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal("jard"),
    version: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$literal$3e$__["z"].literal(1),
    exportedAt: iso,
    tables: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
        user_video_state: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            video_id: int,
            status: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
                "unsorted",
                "assigned",
                "in_progress",
                "done",
                "to_repeat"
            ]),
            importance: int.min(1).max(5).nullable(),
            track_override: int.nullable(),
            core_idea: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(2000).nullable(),
            position_sec: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().min(0),
            completed_at: iso.nullable(),
            last_opened_at: iso.nullable(),
            needs_review: int.min(0).max(1),
            next_review_at: iso.nullable(),
            review_count: int.min(0)
        })).max(100_000),
        notes: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            id: int,
            video_id: int.nullable(),
            book_id: int.nullable(),
            body: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(10_000),
            timestamp_sec: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$number$3e$__["z"].number().nullable(),
            created_at: iso,
            updated_at: iso
        })).max(200_000),
        study_sessions: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            id: int,
            started_at: iso,
            ended_at: iso.nullable(),
            seconds: int.min(0),
            video_id: int.nullable(),
            kind: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(40)
        })).max(500_000),
        daily_activity: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            date: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^\d{4}-\d{2}-\d{2}$/),
            seconds: int.min(0),
            items_done: int.min(0)
        })).max(50_000),
        review_queue: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            id: int,
            video_id: int,
            due_at: iso,
            interval_days: int.min(1),
            done_at: iso.nullable()
        })).max(200_000),
        book_progress: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            book_id: int,
            pages_read: int.min(0),
            total_pages: int.min(1).nullable(),
            status: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(40)
        })).max(10_000),
        period_summaries: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            approx_year: int,
            stage: int,
            body: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(10_000)
        })).max(1_000),
        reminders: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            id: int,
            kind: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
                "study",
                "review",
                "streak"
            ]),
            time_local: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
            days_mask: int.min(1).max(127),
            channel: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$enum$3e$__["z"].enum([
                "push",
                "email"
            ]),
            enabled: int.min(0).max(1)
        })).max(1_000),
        settings: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            key: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(100),
            value: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(1000)
        })).max(1_000),
        saved_views: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$array$3e$__["z"].array(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$object$3e$__["z"].object({
            id: int,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(100),
            query: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zod$2f$v4$2f$classic$2f$external$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__$2a$__as__z__$2e$string$3e$__["z"].string().max(2000),
            created_at: iso
        })).max(1_000)
    })
});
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
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/repo/transfer.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "ensureSavedViews",
    ()=>ensureSavedViews,
    "exportAll",
    ()=>exportAll,
    "importAll",
    ()=>importAll,
    "notesCsv",
    ()=>notesCsv,
    "videosCsv",
    ()=>videosCsv
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$csv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/csv.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const TABLES = [
    "user_video_state",
    "notes",
    "study_sessions",
    "daily_activity",
    "review_queue",
    "book_progress",
    "period_summaries",
    "reminders",
    "settings",
    "saved_views"
];
async function ensureSavedViews() {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().exec("CREATE TABLE IF NOT EXISTS saved_views(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, query TEXT NOT NULL, created_at TEXT NOT NULL)");
}
async function exportAll(now = new Date()) {
    await ensureSavedViews();
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    const t = Object.fromEntries(await Promise.all(TABLES.map(async (n)=>[
            n,
            await db.prepare(`SELECT * FROM ${n}`).all()
        ])));
    // Per-day "already sent" markers are runtime state, not user data.
    t.settings = t.settings.filter((s)=>!String(s.key).startsWith("reminder_sent_"));
    return {
        app: "jard",
        version: 1,
        exportedAt: now.toISOString(),
        tables: t
    };
}
async function importAll(b) {
    await ensureSavedViews();
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    const counts = {};
    const videos = new Set((await db.prepare("SELECT id FROM videos").all()).map((r)=>r.id));
    const books = new Set((await db.prepare("SELECT id FROM books").all()).map((r)=>r.id));
    const insert = async (tx, table, rows)=>{
        counts[table] = 0;
        if (!rows.length) return;
        const cols = Object.keys(rows[0]);
        const st = tx.prepare(`INSERT INTO ${table}(${cols.join(",")}) VALUES(${cols.map((c)=>"@" + c).join(",")})`);
        for (const r of rows){
            await st.run(r);
            counts[table]++;
        }
    };
    await db.transaction(async (tx)=>{
        for (const n of [
            ...TABLES
        ].reverse()){
            if (n === "settings") await tx.prepare("DELETE FROM settings WHERE key NOT LIKE 'reminder_sent_%'").run();
            else await tx.prepare(`DELETE FROM ${n}`).run();
        }
        const T = b.tables;
        await insert(tx, "user_video_state", T.user_video_state.filter((r)=>videos.has(r.video_id)));
        await insert(tx, "notes", T.notes.filter((r)=>(r.video_id == null || videos.has(r.video_id)) && (r.book_id == null || books.has(r.book_id))));
        await insert(tx, "study_sessions", T.study_sessions.filter((r)=>r.video_id == null || videos.has(r.video_id)));
        await insert(tx, "daily_activity", T.daily_activity);
        await insert(tx, "review_queue", T.review_queue.filter((r)=>videos.has(r.video_id)));
        await insert(tx, "book_progress", T.book_progress.filter((r)=>books.has(r.book_id)));
        await insert(tx, "period_summaries", T.period_summaries);
        await insert(tx, "reminders", T.reminders);
        await insert(tx, "settings", T.settings);
        await insert(tx, "saved_views", T.saved_views);
    });
    return counts;
}
async function videosCsv() {
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare(`SELECT v.id, v.title, s.title series, v.episode_label episode, t.name track, v.duration_min, v.approx_year year,
              COALESCE(u.status,'unsorted') status, u.importance, u.core_idea, COALESCE(u.position_sec,0) position_sec,
              u.completed_at, COALESCE(u.needs_review,0) needs_review, u.next_review_at, COALESCE(u.review_count,0) review_count,
              v.watch_url url
       FROM videos v LEFT JOIN series s ON s.id=v.series_id
       LEFT JOIN user_video_state u ON u.video_id=v.id
       LEFT JOIN tracks t ON t.id=COALESCE(u.track_override, v.track_id)
       ORDER BY v.approx_year, v.series_id, v.episode_label, v.id`).all();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$csv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toCsv"])(rows, [
        {
            key: "id",
            header: "id"
        },
        {
            key: "title",
            header: "العنوان"
        },
        {
            key: "series",
            header: "السلسلة"
        },
        {
            key: "episode",
            header: "الحلقة"
        },
        {
            key: "track",
            header: "المسار"
        },
        {
            key: "duration_min",
            header: "المدة (د)"
        },
        {
            key: "year",
            header: "السنة"
        },
        {
            key: "status",
            header: "الحالة"
        },
        {
            key: "importance",
            header: "الأهمية"
        },
        {
            key: "core_idea",
            header: "الفكرة المحركة"
        },
        {
            key: "position_sec",
            header: "الموضع (ث)"
        },
        {
            key: "completed_at",
            header: "تاريخ الإنهاء"
        },
        {
            key: "needs_review",
            header: "للتكرار"
        },
        {
            key: "next_review_at",
            header: "موعد المراجعة"
        },
        {
            key: "review_count",
            header: "عدد المراجعات"
        },
        {
            key: "url",
            header: "الرابط"
        }
    ]);
}
async function notesCsv() {
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare(`SELECT n.id, COALESCE(v.title, b.title) item, CASE WHEN n.video_id IS NOT NULL THEN 'فيديو' ELSE 'كتاب' END kind,
              n.timestamp_sec, n.body, n.created_at
       FROM notes n LEFT JOIN videos v ON v.id=n.video_id LEFT JOIN books b ON b.id=n.book_id ORDER BY n.id`).all();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$csv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toCsv"])(rows, [
        {
            key: "id",
            header: "id"
        },
        {
            key: "kind",
            header: "النوع"
        },
        {
            key: "item",
            header: "العنصر"
        },
        {
            key: "timestamp_sec",
            header: "اللحظة (ث)"
        },
        {
            key: "body",
            header: "الملاحظة"
        },
        {
            key: "created_at",
            header: "التاريخ"
        }
    ]);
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

//# sourceMappingURL=%5Broot-of-the-server%5D__1mjmv3o7fyo1o._.js.map