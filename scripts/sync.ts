/**
 * Merge catalogue changes (channel_inventory.db) into data/jard.db WITHOUT touching user data.
 *   npm run sync          dry run: prints what would change, writes nothing
 *   npm run sync:apply    backs up data/jard.db to data/backups/, then applies
 */
import path from "node:path";
import { syncInventory } from "../src/server/sync-inventory";

const root = process.cwd();
const target = process.env.JARD_DB ?? path.join(root, "data", "jard.db");
const inv = process.env.JARD_INVENTORY ?? path.join(root, "channel_inventory.db");
const apply = process.argv.includes("--apply");

syncInventory(target, inv, { apply })
  .then((r) => {
    console.log(apply ? "APPLIED" : "DRY RUN (nothing written; use --apply)");
    if (r.backup) console.log("backup:", r.backup);
    console.table(r.tables);
    console.table(r.links);
    if (r.addedColumns.length) console.log("added columns:", r.addedColumns.join(", "));
    if (r.orphanedVideos.length) console.log(`kept ${r.orphanedVideos.length} local videos missing from inventory (never deleted)`);
  })
  .catch((e) => { console.error("SYNC ABORTED, nothing changed:", e.message); process.exit(1); });
