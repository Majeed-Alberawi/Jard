module.exports=[(()=>{"use strict";return["[project]/src/app/api/overview/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$overview$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/overview.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$overview$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$overview$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
const dynamic = "force-dynamic";
const GET = async ()=>__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$overview$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["overview"])());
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
const useRemote = ("TURBOPACK compile-time value", "development") === "production" || process.env.JARD_REMOTE === "1";
const REMOTE = useRemote && process.env.TURSO_URL && !process.env.JARD_DB ? process.env.TURSO_URL : null;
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
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/repo/overview.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "overview",
    ()=>overview
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
async function overview() {
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    const one = async (sql)=>await db.prepare(sql).get();
    const t = await one("SELECT count(*) videos, coalesce(sum(duration_min),0) minutes, coalesce(sum(is_central),0) central FROM videos");
    const st = await one("SELECT coalesce(sum(status='done'),0) done, coalesce(sum(status='in_progress'),0) inProgress FROM user_video_state");
    return {
        totals: {
            ...t,
            ...st,
            series: (await one("SELECT count(*) c FROM series")).c,
            books: (await one("SELECT count(*) c FROM books")).c
        },
        byTrack: await db.prepare("SELECT t.name track, count(v.id) videos, round(coalesce(sum(v.duration_min),0)) minutes FROM tracks t JOIN videos v ON v.track_id=t.id GROUP BY t.id ORDER BY t.sort_order").all(),
        byYear: await db.prepare("SELECT approx_year year, count(*) videos, round(sum(duration_min)) minutes FROM videos WHERE approx_year IS NOT NULL GROUP BY approx_year ORDER BY approx_year").all(),
        stages: await db.prepare(`SELECT v.stage, min(v.approx_year) fromYear, max(v.approx_year) toYear, count(*) videos, round(sum(v.duration_min)) minutes,
              sum(v.is_central) central, coalesce(sum(u.status='done'),0) done, coalesce(sum(u.status='in_progress'),0) inProgress,
              si.image image, coalesce(si.alt,'') imageAlt
       FROM videos v LEFT JOIN user_video_state u ON u.video_id=v.id LEFT JOIN stage_images si ON si.stage=v.stage WHERE v.stage IS NOT NULL GROUP BY v.stage ORDER BY v.stage`).all()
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

//# sourceMappingURL=%5Broot-of-the-server%5D__08iy5en4f30jz._.js.map