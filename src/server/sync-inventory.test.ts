import Database from "better-sqlite3";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { syncInventory } from "./sync-inventory";

const INV = `
create table channels(id integer primary key, name text);
create table categories(id integer primary key, name text);
create table tracks(id integer primary key, name text);
create table importance_levels(id integer primary key, name text);
create table statuses(id integer primary key, name text);
create table tags(id integer primary key, name text);
create table series(id integer primary key, channel_id int, title text, playlist_id text, note text);
create table videos(id integer primary key, channel_id int, youtube_id text unique, title text, series_id int, note text);
create table books(id integer primary key, title text);
create table series_tracks(series_id int, track_id int, primary key(series_id,track_id));
create table series_tags(series_id int, tag_id int, primary key(series_id,tag_id));
create table video_tags(video_id int, tag_id int, primary key(video_id,tag_id));
create table book_series(book_id int, series_id int, primary key(book_id,series_id));
create virtual table video_fts using fts5(title,note);
create virtual table series_fts using fts5(title,note);
`;
const USER = `
create table user_video_state(video_id integer primary key references videos(id), status text);
create table notes(id integer primary key, video_id int, body text);
create table study_sessions(id integer primary key);
create table daily_activity(date text primary key);
create table review_queue(id integer primary key);
create table book_progress(book_id integer primary key);
create table period_summaries(approx_year int, stage int);
create table reminders(id integer primary key);
create table push_subscriptions(id integer primary key);
create table settings(key text primary key, value text);
create table saved_views(id integer primary key);
`;

function mk(dir: string, name: string, extra: string) {
  const p = path.join(dir, name);
  const d = new Database(p);
  d.exec(INV + extra);
  d.close();
  return p;
}

describe("syncInventory", () => {
  it("adds + updates catalogue rows, keeps user data, never deletes", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jard-sync-"));
    const target = mk(dir, "t.db", USER + `
      insert into channels values(1,'c'); insert into series values(1,1,'S','PL1',null);
      insert into videos values(1,1,'aaaaaaaaaaa','old title',1,null),(2,1,'bbbbbbbbbbb','gone',1,null);
      insert into user_video_state values(1,'done'); insert into notes values(1,1,'mine');`);
    const inv = mk(dir, "i.db", `
      insert into channels values(1,'c'); insert into series values(1,1,'S renamed','PL1',null),(2,1,'New','PL2',null);
      insert into videos values(1,1,'aaaaaaaaaaa','new title',1,null),(3,1,'ccccccccccc','added',2,null);`);

    const dry = await syncInventory(target, inv, { apply: false });
    expect(dry.applied).toBe(false);
    expect(new Database(target).prepare("select title from videos where id=1").get()).toEqual({ title: "old title" });

    const r = await syncInventory(target, inv, { apply: true });
    expect(r.tables.videos).toMatchObject({ added: 1, updated: 1, orphaned: 1 });
    expect(r.backup && fs.existsSync(r.backup)).toBe(true);
    const d = new Database(target);
    expect(d.prepare("select title from videos where id=1").get()).toEqual({ title: "new title" });
    expect(d.prepare("select count(*) c from videos").get()).toEqual({ c: 3 }); // orphan kept
    expect(d.prepare("select status from user_video_state").get()).toEqual({ status: "done" });
    expect(d.prepare("select body from notes").get()).toEqual({ body: "mine" });
    expect(d.prepare("select count(*) c from video_fts where video_fts match 'added'").get()).toEqual({ c: 1 });
  });

  it("adds a new inventory column (published_at) to the local catalogue and fills it", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jard-sync-"));
    const target = mk(dir, "t.db", USER + `insert into channels values(1,'c'); insert into videos values(1,1,'aaaaaaaaaaa','x',null,null); insert into user_video_state values(1,'done');`);
    const inv = mk(dir, "i.db", `alter table videos add column published_at text;
      insert into channels values(1,'c'); insert into videos values(1,1,'aaaaaaaaaaa','x',null,null,'2020-05-01');`);
    const r = await syncInventory(target, inv, { apply: true });
    expect(r.addedColumns).toEqual(["videos.published_at"]);
    const d = new Database(target);
    expect(d.prepare("select published_at p from videos").get()).toEqual({ p: "2020-05-01" });
    expect(d.prepare("select status from user_video_state").get()).toEqual({ status: "done" });
  });

  it("aborts without changes when an id is reused by another video", async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "jard-sync-"));
    const target = mk(dir, "t.db", USER + `insert into channels values(1,'c'); insert into videos values(1,1,'aaaaaaaaaaa','x',null,null);`);
    const inv = mk(dir, "i.db", `insert into channels values(1,'c'); insert into videos values(1,1,'zzzzzzzzzzz','y',null,null);`);
    await expect(syncInventory(target, inv, { apply: true })).rejects.toThrow(/reused/);
    expect(new Database(target).prepare("select youtube_id from videos").get()).toEqual({ youtube_id: "aaaaaaaaaaa" });
  });
});
