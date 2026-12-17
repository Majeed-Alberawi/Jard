module.exports=[(()=>{"use strict";return["[project]/src/app/api/analytics/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/user.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/analytics.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const dynamic = "force-dynamic";
async function GET() {
    const user = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getCurrentUser"])();
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["analytics"])(user.timeZone));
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
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/features/listening/score.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "importanceScore",
    ()=>importanceScore
]);
const importanceScore = (v)=>v.userImportance ?? (v.importanceRank ? Math.max(1, 6 - v.importanceRank) : 3);
}),"[project]/src/lib/analytics.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "adherence",
    ()=>adherence,
    "cumulativeSeries",
    ()=>cumulativeSeries,
    "estimatePace",
    ()=>estimatePace,
    "planFinish",
    ()=>planFinish,
    "weekStart",
    ()=>weekStart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/stats.ts [app-route] (ecmascript)");
;
function weekStart(key) {
    const [y, m, d] = key.split("-").map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = Sunday
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(key, -((dow + 1) % 7));
}
function cumulativeSeries(completions, from, to) {
    const byDay = new Map();
    let videos = 0;
    let minutes = 0;
    for (const c of completions){
        if (c.date < from) {
            videos++;
            minutes += c.minutes;
        } else {
            const e = byDay.get(c.date) ?? {
                n: 0,
                m: 0
            };
            e.n++;
            e.m += c.minutes;
            byDay.set(c.date, e);
        }
    }
    const out = [];
    for(let d = from; d <= to; d = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(d, 1)){
        const e = byDay.get(d);
        if (e) {
            videos += e.n;
            minutes += e.m;
        }
        out.push({
            date: d,
            videos,
            minutes: Math.round(minutes)
        });
    }
    return out;
}
function estimatePace(completions, remainingMin, today, windowDays = 14) {
    const from = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(today, -(windowDays - 1));
    const done = completions.filter((c)=>c.date >= from && c.date <= today).reduce((s, c)=>s + c.minutes, 0);
    const perDay = done / windowDays;
    if (remainingMin <= 0) return {
        perDay,
        remainingMin: 0,
        daysLeft: 0,
        finishDate: today
    };
    if (perDay <= 0) return {
        perDay,
        remainingMin,
        daysLeft: null,
        finishDate: null
    };
    const daysLeft = Math.ceil(remainingMin / perDay);
    return {
        perDay,
        remainingMin,
        daysLeft,
        finishDate: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(today, daysLeft)
    };
}
function adherence(dueInWindow, doneOfThose) {
    return dueInWindow > 0 ? Math.round(doneOfThose / dueInWindow * 100) : null;
}
const utc = (k)=>{
    const [y, m, d] = k.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
};
const daysBetween = (a, b)=>Math.round((utc(b) - utc(a)) / 86400000);
function planFinish(remainingMin, minPerDay, weekdays, start) {
    if (remainingMin <= 0) return {
        studyDays: 0,
        calendarDays: 0,
        finishDate: start,
        lastDayMin: 0
    };
    if (!(minPerDay > 0) || !weekdays.length) return null;
    const set = new Set(weekdays);
    const perWeek = set.size;
    // Skip whole weeks in O(1); simulate only the last partial stretch.
    const weekMin = perWeek * minPerDay;
    const fullWeeks = Math.max(0, Math.ceil(remainingMin / weekMin) - 1);
    let left = remainingMin - fullWeeks * weekMin;
    let day = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(start, fullWeeks * 7);
    let studyDays = fullWeeks * perWeek;
    for(let i = 0; i < 14; i++, day = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(day, 1)){
        if (!set.has(new Date(utc(day)).getUTCDay())) continue;
        studyDays++;
        if (left <= minPerDay) {
            const calendarDays = daysBetween(start, day) + 1;
            return {
                studyDays,
                calendarDays,
                finishDate: day,
                lastDayMin: Math.round(left)
            };
        }
        left -= minPerDay;
    }
    return null;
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
}),"[project]/src/server/repo/analytics.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "analytics",
    ()=>analytics
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/analytics.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/stats.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/videos.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$browse$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/src/server/repo/browse.ts [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/state.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$today$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/today.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$browse$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$today$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$browse$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$today$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
const SKIP = "تخطّي";
async function analytics(timeZone, now = new Date()) {
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    const today = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(now, timeZone);
    const { dailyGoalMin } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSettings"])();
    // Completions in the user's time zone, with the content minutes of each finished video.
    const done = await db.prepare("SELECT u.completed_at c, v.duration_min m FROM user_video_state u JOIN videos v ON v.id=u.video_id WHERE u.completed_at IS NOT NULL").all();
    const completions = done.map((r)=>({
            date: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(new Date(r.c), timeZone),
            minutes: r.m ?? 0
        }));
    const first = completions.length ? completions.map((c)=>c.date).sort()[0] : today;
    const from90 = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(today, -89);
    const progress = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cumulativeSeries"])(completions, first > from90 ? first : from90, today);
    const act = await db.prepare("SELECT date, seconds FROM daily_activity").all();
    const sec = new Map(act.map((r)=>[
            r.date,
            r.seconds
        ]));
    const daily = [];
    for(let d = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(today, -29); d <= today; d = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(d, 1))daily.push({
        date: d,
        minutes: Math.round((sec.get(d) ?? 0) / 60)
    });
    const weeks = new Map();
    for(let i = 11; i >= 0; i--)weeks.set((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["weekStart"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(today, -7 * i)), 0);
    for (const [d, s] of sec){
        const w = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["weekStart"])(d);
        if (weeks.has(w)) weeks.set(w, weeks.get(w) + s);
    }
    const weekly = [
        ...weeks
    ].map(([week, s])=>({
            week,
            minutes: Math.round(s / 60)
        }));
    const byTrack = (await db.prepare(`SELECT COALESCE(t.name,'غير محدد') track, sum(s.seconds) sec
         FROM study_sessions s JOIN videos v ON v.id=s.video_id
         LEFT JOIN user_video_state u ON u.video_id=v.id
         LEFT JOIN tracks t ON t.id=COALESCE(u.track_override, v.track_id)
         GROUP BY track ORDER BY sec DESC`).all()).map((r)=>({
            track: r.track,
            minutes: Math.round(r.sec / 60)
        }));
    const open = (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listVideos"])({})).filter((v)=>v.track !== SKIP && v.status !== "done");
    const remaining = open.reduce((s, v)=>s + (v.durationMin ?? 0), 0);
    const left = (v)=>Math.max(0, (v.durationMin ?? 0) - (v.status === "in_progress" ? v.positionSec / 60 : 0));
    const sMap = new Map();
    const tMap = new Map();
    for (const v of open){
        const m = left(v);
        if (v.seriesId != null) sMap.set(v.seriesId, {
            id: v.seriesId,
            title: v.seriesTitle ?? "",
            min: (sMap.get(v.seriesId)?.min ?? 0) + m
        });
        if (v.track) tMap.set(v.track, (tMap.get(v.track) ?? 0) + m);
    }
    const plan = {
        allMin: Math.round(open.reduce((a, v)=>a + left(v), 0)),
        series: [
            ...sMap.values()
        ].filter((x)=>x.min > 0).map((x)=>({
                ...x,
                min: Math.round(x.min)
            })).sort((a, b)=>a.title.localeCompare(b.title, "ar")),
        tracks: [
            ...tMap
        ].filter(([, m])=>m > 0).map(([track, m])=>({
                track,
                min: Math.round(m)
            }))
    };
    const pace = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimatePace"])(completions, remaining, today);
    const last14 = daily.slice(-14).reduce((s, d)=>s + d.minutes, 0);
    const from30 = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(today, -29);
    const q = await db.prepare("SELECT due_at, done_at FROM review_queue").all();
    const inWin = q.filter((r)=>{
        const k = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(new Date(r.due_at), timeZone);
        return k >= from30 && k <= today;
    });
    const doneInWin = inWin.filter((r)=>r.done_at).length;
    const overdueNow = q.filter((r)=>!r.done_at && (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(new Date(r.due_at), timeZone) < today).length;
    return {
        timeZone,
        today,
        plan,
        goalMin: dailyGoalMin,
        progress,
        daily,
        weekly,
        byTrack,
        pace: {
            ...pace,
            studyPerDay: Math.round(last14 / 14)
        },
        bySeries: (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$browse$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["listCentral"])()).filter((s)=>s.indexed > 0).map((s)=>({
                id: s.id,
                title: s.title,
                done: s.done,
                indexed: s.indexed
            })),
        byPeriod: (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$today$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["today"])(timeZone, now)).periods.map((p)=>({
                year: p.year,
                done: p.done,
                total: p.total
            })),
        reviews: {
            dueLast30: inWin.length,
            doneLast30: doneInWin,
            adherence: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$analytics$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["adherence"])(inWin.length, doneInWin),
            overdueNow
        }
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/repo/browse.ts [app-route] (ecmascript) <locals>",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "addBookNote",
    ()=>addBookNote,
    "bookExists",
    ()=>bookExists,
    "episodeKey",
    ()=>episodeKey,
    "getSeries",
    ()=>getSeries,
    "listBookNotes",
    ()=>listBookNotes,
    "listBooks",
    ()=>listBooks,
    "listCentral",
    ()=>listCentral,
    "listListening",
    ()=>listListening,
    "setBookProgress",
    ()=>setBookProgress,
    "teachingOrder",
    ()=>teachingOrder
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/videos.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$features$2f$listening$2f$score$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/features/listening/score.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
function episodeKey(label) {
    const m = label?.match(/\d+/);
    return m ? Number(m[0]) : Number.MAX_SAFE_INTEGER;
}
function teachingOrder(rows) {
    return [
        ...rows
    ].sort((a, b)=>episodeKey(a.episodeLabel) - episodeKey(b.episodeLabel) || a.id - b.id);
}
async function seriesBooks(seriesId) {
    return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT b.id, b.title FROM book_series bs JOIN books b ON b.id=bs.book_id WHERE bs.series_id=? ORDER BY b.read_order, b.id").all(seriesId);
}
async function listCentral() {
    // Suggested starting order: foundational categories first (category id), then the channel's own order.
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare(`SELECT s.id, s.title, s.video_count, s.note, s.playlist_id, c.name category, t.name track
       FROM series s LEFT JOIN categories c ON c.id=s.category_id LEFT JOIN tracks t ON t.id=s.primary_track_id
       WHERE s.is_central=1 ORDER BY s.category_id, s.id`).all();
    const vids = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listVideos"])({});
    return Promise.all(rows.map(async (r, i)=>{
        const eps = vids.filter((v)=>v.seriesId === r.id);
        return {
            id: r.id,
            title: r.title,
            category: r.category ?? null,
            track: r.track ?? null,
            playlistUrl: r.playlist_id ? `https://www.youtube.com/playlist?list=${r.playlist_id}` : null,
            totalVideos: r.video_count ?? null,
            indexed: eps.length,
            done: eps.filter((v)=>v.status === "done").length,
            order: i + 1,
            note: r.note ?? null,
            books: await seriesBooks(r.id)
        };
    }));
}
async function getSeries(id) {
    const card = (await listCentral()).find((s)=>s.id === id);
    if (card) return {
        ...card,
        episodes: teachingOrder(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listVideos"])({
            series: id
        }))
    };
    // Non-central series are still viewable.
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT id, title, video_count, note, playlist_id FROM series WHERE id=?").get(id);
    if (!r) return null;
    const eps = teachingOrder(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listVideos"])({
        series: id
    }));
    return {
        id,
        title: r.title,
        category: null,
        track: null,
        order: 0,
        note: r.note ?? null,
        playlistUrl: r.playlist_id ? `https://www.youtube.com/playlist?list=${r.playlist_id}` : null,
        totalVideos: r.video_count ?? null,
        indexed: eps.length,
        done: eps.filter((v)=>v.status === "done").length,
        books: await seriesBooks(id),
        episodes: eps
    };
}
const FOCUS = "تركيز";
const SKIP = "تخطّي";
;
;
async function listListening(maxMin, done = false) {
    const rows = (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listVideos"])({})).filter((v)=>(v.track === "استماع" || v.listenInGaps) && v.track !== FOCUS && v.track !== SKIP && (done ? v.status === "done" : v.status !== "done"));
    if (done) return rows.sort((a, b)=>(b.lastOpenedAt ?? "").localeCompare(a.lastOpenedAt ?? "") || b.id - a.id);
    const fit = maxMin ? rows.filter((v)=>(v.durationMin ?? 0) <= maxMin) : rows;
    return fit.sort((a, b)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$features$2f$listening$2f$score$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["importanceScore"])(b) - (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$features$2f$listening$2f$score$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["importanceScore"])(a) || (a.durationMin ?? 0) - (b.durationMin ?? 0));
}
async function listBooks() {
    const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare(`SELECT b.*, COALESCE(p.pages_read,0) pages_read, p.total_pages, COALESCE(p.status,'unsorted') pstatus
       FROM books b LEFT JOIN book_progress p ON p.book_id=b.id
       ORDER BY CASE b.group_name WHEN 'المنهج الإصلاحي' THEN 0 WHEN 'تعزيز اليقين' THEN 1 ELSE 2 END, b.group_name, COALESCE(b.read_order, 999), b.id`).all();
    const links = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT bs.book_id, s.id, s.title FROM book_series bs JOIN series s ON s.id=bs.series_id").all();
    return rows.map((r)=>({
            id: r.id,
            group: r.group_name ?? null,
            readOrder: r.read_order ?? null,
            title: r.title,
            howToRead: r.how_to_read ?? null,
            note: r.note ?? null,
            series: links.filter((l)=>l.book_id === r.id).map((l)=>({
                    id: l.id,
                    title: l.title
                })),
            pagesRead: r.pages_read,
            totalPages: r.total_pages ?? null,
            status: r.pstatus
        }));
}
async function setBookProgress(bookId, p) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().transaction(async (db)=>{
        await db.prepare("INSERT OR IGNORE INTO book_progress(book_id) VALUES(?)").run(bookId);
        if (p.pagesRead !== undefined) await db.prepare("UPDATE book_progress SET pages_read=? WHERE book_id=?").run(p.pagesRead, bookId);
        if (p.totalPages !== undefined) await db.prepare("UPDATE book_progress SET total_pages=? WHERE book_id=?").run(p.totalPages, bookId);
        const row = await db.prepare("SELECT pages_read, total_pages FROM book_progress WHERE book_id=?").get(bookId);
        const status = p.status ?? (row.total_pages && row.pages_read >= row.total_pages ? "done" : row.pages_read > 0 ? "in_progress" : "unsorted");
        await db.prepare("UPDATE book_progress SET status=? WHERE book_id=?").run(status, bookId);
    });
}
const mapNote = (r)=>({
        id: r.id,
        videoId: r.book_id,
        body: r.body,
        timestampSec: r.timestamp_sec ?? null,
        createdAt: r.created_at
    });
const listBookNotes = async (bookId)=>(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT * FROM notes WHERE book_id=? ORDER BY id").all(bookId)).map(mapNote);
async function addBookNote(bookId, body, now = new Date()) {
    const iso = now.toISOString();
    const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("INSERT INTO notes(book_id, body, created_at, updated_at) VALUES(?,?,?,?)").run(bookId, body, iso, iso);
    return mapNote(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT * FROM notes WHERE id=?").get(r.lastInsertRowid));
}
const bookExists = async (id)=>!!await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare("SELECT 1 FROM books WHERE id=?").get(id);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/repo/review.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "completeReview",
    ()=>completeReview,
    "dueCount",
    ()=>dueCount,
    "listReviews",
    ()=>listReviews
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/review.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/stats.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
const SELECT = `
  SELECT q.id, q.video_id, v.title, s.title series_title, u.core_idea, q.due_at, q.interval_days, COALESCE(u.review_count,0) review_count,
         (SELECT count(*) FROM notes n WHERE n.video_id = q.video_id) note_count
  FROM review_queue q
  JOIN videos v ON v.id = q.video_id
  LEFT JOIN series s ON s.id = v.series_id
  LEFT JOIN user_video_state u ON u.video_id = q.video_id
  WHERE q.done_at IS NULL`;
const map = (r)=>({
        id: r.id,
        videoId: r.video_id,
        title: r.title,
        seriesTitle: r.series_title ?? null,
        coreIdea: r.core_idea ?? null,
        noteCount: r.note_count,
        dueAt: r.due_at,
        intervalDays: r.interval_days,
        reviewCount: r.review_count
    });
async function listReviews(timeZone, now = new Date()) {
    const today = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(now, timeZone);
    const all = (await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().prepare(`${SELECT} ORDER BY q.due_at`).all()).map(map);
    const due = all.filter((r)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(new Date(r.dueAt), timeZone) <= today);
    const upcoming = all.filter((r)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(new Date(r.dueAt), timeZone) > today);
    return {
        due,
        upcoming
    };
}
const dueCount = async (timeZone, now = new Date())=>(await listReviews(timeZone, now)).due.length;
async function completeReview(id, remembered, now = new Date()) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])().transaction(async (db)=>{
        const q = await db.prepare("SELECT video_id, interval_days FROM review_queue WHERE id=? AND done_at IS NULL").get(id);
        if (!q) return false;
        await db.prepare("UPDATE review_queue SET done_at=? WHERE id=?").run(now.toISOString(), id);
        await db.prepare("INSERT OR IGNORE INTO user_video_state(video_id) VALUES(?)").run(q.video_id);
        const { days } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["nextStep"])(q.interval_days, remembered);
        if (days === null) {
            await db.prepare("UPDATE user_video_state SET review_count=review_count+1, needs_review=0, next_review_at=NULL, status='done' WHERE video_id=?").run(q.video_id);
        } else {
            const due = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDaysISO"])(now, days);
            await db.prepare("INSERT INTO review_queue(video_id, due_at, interval_days) VALUES(?,?,?)").run(q.video_id, due, days);
            await db.prepare("UPDATE user_video_state SET review_count=review_count+1, needs_review=1, next_review_at=? WHERE video_id=?").run(due, q.video_id);
        }
        return true;
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/repo/state.ts [app-route] (ecmascript)",((__turbopack_context__) => {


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
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/repo/today.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "suggestNext",
    ()=>suggestNext,
    "today",
    ()=>today
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/db/client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/stats.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/videos.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/state.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/review.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const SKIP_TRACK = "تخطّي";
function suggestNext(all) {
    const open = all.filter((v)=>v.status !== "done" && v.track !== SKIP_TRACK);
    if (!open.length) return null;
    const firstYear = Math.min(...open.map((v)=>v.approxYear ?? 9999));
    const inPeriod = open.filter((v)=>(v.approxYear ?? 9999) === firstYear);
    return inPeriod.find((v)=>v.isCentral) ?? inPeriod[0];
}
async function today(timeZone, now = new Date()) {
    const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$db$2f$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sqlite"])();
    const { dailyGoalMin, activeDayMin } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getSettings"])();
    const todayKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dayKey"])(now, timeZone);
    const all = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listVideos"])({}); // already chronological
    const counted = all.filter((v)=>v.track !== SKIP_TRACK);
    const done = counted.filter((v)=>v.status === "done");
    const sum = (a)=>a.reduce((s, v)=>s + (v.durationMin ?? 0), 0);
    const periodMap = new Map();
    for (const v of counted){
        if (v.approxYear == null) continue;
        const p = periodMap.get(v.approxYear) ?? {
            year: v.approxYear,
            stage: v.stage ?? 0,
            done: 0,
            total: 0
        };
        p.total++;
        if (v.status === "done") p.done++;
        periodMap.set(v.approxYear, p);
    }
    const act = await db.prepare("SELECT date, seconds FROM daily_activity").all();
    const from = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(todayKey, -7 * 17);
    const bySec = new Map(act.map((r)=>[
            r.date,
            r.seconds
        ]));
    const heatmap = [];
    for(let d = from; d <= todayKey; d = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["addDays"])(d, 1))heatmap.push({
        date: d,
        seconds: bySec.get(d) ?? 0
    });
    const reviewsDue = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["dueCount"])(timeZone, now);
    return {
        timeZone,
        goalMin: dailyGoalMin,
        activeDayMin,
        todaySec: bySec.get(todayKey) ?? 0,
        progress: {
            videosDone: done.length,
            videosTotal: counted.length,
            minDone: sum(done),
            minTotal: sum(counted)
        },
        periods: [
            ...periodMap.values()
        ].sort((a, b)=>a.year - b.year),
        streaks: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["computeStreaks"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$stats$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["activeDaysFrom"])(act, activeDayMin), todayKey),
        heatmap,
        reviewsDue,
        last: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$videos$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["lastOpened"])(),
        next: suggestNext(all)
    };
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
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/server/user.ts [app-route] (ecmascript)",((__turbopack_context__) => {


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

//# sourceMappingURL=%5Broot-of-the-server%5D__1kc0b8h6zklm6._.js.map