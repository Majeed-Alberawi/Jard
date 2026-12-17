/**
 * Attach a cover image to a stage (المرحلة).
 *   npm run stage-image -- 1 ~/Downloads/cover.jpg [--alt "وصف الصورة"]
 *   npm run stage-image -- --remove 1
 *   npm run stage-image -- --list
 * Copies the file to public/stages/stage-<n>.<ext> and records it in the stage_images table.
 */
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dbPath = process.env.JARD_DB ?? path.join(root, "data", "jard.db");
const EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".svg"]);
const args = process.argv.slice(2);
const altAt = args.indexOf("--alt");
const alt = altAt >= 0 ? args.splice(altAt, 2)[1] ?? "" : "";

const db = new Database(dbPath);
db.exec(fs.readFileSync(path.join(root, "src", "db", "user-schema.sql"), "utf8"));
const dir = path.join(root, "public", "stages");

if (args[0] === "--list") {
  console.table(db.prepare("select stage, image, alt from stage_images order by stage").all());
} else if (args[0] === "--remove") {
  const n = Number(args[1]);
  const row = db.prepare("select image from stage_images where stage=?").get(n) as { image: string } | undefined;
  if (row) fs.rmSync(path.join(root, "public", row.image), { force: true });
  db.prepare("delete from stage_images where stage=?").run(n);
  console.log(`removed stage ${n}`);
} else {
  const n = Number(args[0]);
  const src = args[1] && path.resolve(args[1].replace(/^~/, process.env.HOME ?? "~"));
  if (!Number.isInteger(n) || n < 1 || !src || !fs.existsSync(src)) {
    console.error("usage: npm run stage-image -- <stage> <image-file> [--alt text]");
    process.exit(1);
  }
  const ext = path.extname(src).toLowerCase();
  if (!EXT.has(ext)) { console.error(`unsupported type ${ext}`); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true });
  const old = db.prepare("select image from stage_images where stage=?").get(n) as { image: string } | undefined;
  const name = `stage-${n}${ext}`;
  fs.copyFileSync(src, path.join(dir, name));
  if (old && old.image !== `/stages/${name}`) fs.rmSync(path.join(root, "public", old.image), { force: true });
  db.prepare(
    "insert into stage_images(stage,image,alt,updated_at) values(?,?,?,?) on conflict(stage) do update set image=excluded.image, alt=excluded.alt, updated_at=excluded.updated_at",
  ).run(n, `/stages/${name}`, alt, new Date().toISOString());
  console.log(`stage ${n} -> /stages/${name}`);
}
db.close();
