module.exports=[(()=>{"use strict";return["[project]/src/app/api/reviews/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "GET",
    ()=>GET,
    "dynamic",
    ()=>dynamic
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/user.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/server/repo/review.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const dynamic = "force-dynamic";
async function GET() {
    const user = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$user$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getCurrentUser"])();
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$server$2f$repo$2f$review$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["listReviews"])(user.timeZone));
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
} catch(e) { __turbopack_async_result__(e); } }, false);}),"[project]/src/lib/review.ts [app-route] (ecmascript)",((__turbopack_context__) => {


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
}),"[project]/src/server/repo/review.ts [app-route] (ecmascript)",((__turbopack_context__) => {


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

//# sourceMappingURL=%5Broot-of-the-server%5D__0x5vkz91_msu7._.js.map