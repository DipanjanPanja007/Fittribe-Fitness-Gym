import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { z } from 'zod';
import { httpErr } from '../utils/httpError.js';
import { diffFields, labelOf } from '../utils/diff.js';
import { publishAfterSave } from '../services/publisher.service.js';
import { logActivity } from '../services/activity.service.js';
import { toItem } from '../services/contentBuilder.service.js';
import { destroyImage } from '../services/cloudStore.service.js';

const newId = () => randomUUID().slice(0, 8);
const plain = (d) => (d?.toObject ? d.toObject() : d);

/*
  Builds the standard handlers for one list feature (plans, trainers, timetable, facilities, faqs, reviews).
  Every write follows the same flow: validate -> save in MongoDB -> write the activity log -> publish content.json -> reply.
    Model      the mongoose model of the feature
    itemSchema the zod rules for one item
    max        most items allowed
    area       name shown in the activity log (for example "plans")
    hooks      optional extras: ownedImages(item) and prepare(items, existing) (trainers' photos) and afterSave() (offers' expiry timer)
*/
export function makeListController({ Model, itemSchema, max, area, hooks = {} }) {
  const replaceBody = z.object({ items: z.array(itemSchema).max(max) }).strict();
  const owned = hooks.ownedImages || (() => []);   // Cloudinary files an item owns
  const prepare = hooks.prepare || (async () => {}); // checks/completes items before they are saved
  // Deletes Cloudinary files that no item uses any more
  const dropUnused = async (oldDocs, newItems) => {
    const keep = new Set(newItems.flatMap(owned));
    for (const fileId of oldDocs.flatMap(owned)) if (!keep.has(fileId)) await destroyImage(fileId);
  };
  // One activity log line: who changed what (old text -> new text)
  const log = (req, action, item, changes, verb) => logActivity(req, { action, area, target: labelOf(item), summary: `${verb} "${labelOf(item)}"`, changes });
  // Sends the reply and publishes. Publishing never makes the save fail.
  const done = async (res, extra = {}, status = 200) => {
    Promise.resolve(hooks.afterSave?.()).catch(() => {}); // optional extra step, for example re-planning the offer expiry timer
    return res.status(status).json({ ok: true, saved: true, ...extra, ...(await publishAfterSave()) });
  };

  return {
    // GET /  -> all items in order
    list: async (_req, res) => res.json({ items: (await Model.find().sort('order')).map(toItem) }),

    // POST /  -> add one item at the end
    async create(req, res) {
      const item = itemSchema.parse(req.body);
      if ((await Model.countDocuments()) >= max) throw httpErr(409, `Limit reached: at most ${max} items.`);
      const last = await Model.findOne().sort('-order');
      const doc = { ...item, id: item.id || newId(), order: (last?.order ?? -1) + 1 };
      if (await Model.exists({ id: doc.id })) throw httpErr(409, 'This id already exists');
      await prepare([doc], []);
      await Model.create(doc);
      await log(req, 'created', doc, diffFields({}, doc), 'Added');
      await done(res, { item: toItem(await Model.findOne({ id: doc.id })) }, 201);
    },

    // PUT /:id  -> replace one item
    async update(req, res) {
      const old = await Model.findOne({ id: req.params.id });
      if (!old) throw httpErr(404, 'Not found');
      const item = { ...itemSchema.parse(req.body), id: old.id, order: old.order };
      await prepare([item], [old]);
      await Model.replaceOne({ id: old.id }, item);
      const changes = diffFields(plain(old), item);
      if (changes.length) await log(req, 'updated', item, changes, 'Changed');
      await dropUnused([old], await Model.find()); // compare with everything that remains, not only this item
      await done(res, { item: toItem(await Model.findOne({ id: old.id })) });
    },

    // DELETE /:id  -> remove one item (and its Cloudinary files)
    async remove(req, res) {
      const old = await Model.findOneAndDelete({ id: req.params.id });
      if (!old) throw httpErr(404, 'Not found');
      await log(req, 'deleted', plain(old), diffFields(plain(old), {}), 'Deleted');
      await dropUnused([old], await Model.find());
      await done(res);
    },

    // PUT /  -> save the whole ordered list at once (this is what the admin panel's Save button uses)
    async replaceAll(req, res) {
      const { items } = replaceBody.parse(req.body);
      const list = items.map((it, i) => ({ ...it, id: it.id || newId(), order: i })); // order = position in the array
      if (new Set(list.map((x) => x.id)).size !== list.length) throw httpErr(400, 'Two items have the same id');
      const existing = await Model.find();
      await prepare(list, existing);
      await Model.bulkWrite([
        { deleteMany: { filter: { id: mongoose.trusted({ $nin: list.map((x) => x.id) }) } } }, // remove what is no longer in the list
        ...list.map((x) => ({ replaceOne: { filter: { id: x.id }, replacement: x, upsert: true } })), // add or update the rest
      ]);
      // Activity log: compare the old list with the new one and write one line per added, changed or deleted item
      const before = new Map(existing.map((d) => [d.id, plain(d)]));
      const entries = [];
      for (const it of list) {
        const old = before.get(it.id);
        if (!old) entries.push(['created', it, diffFields({}, it), 'Added']);
        else { const ch = diffFields(old, it); if (ch.length) entries.push(['updated', it, ch, 'Changed']); }
      }
      for (const [id, old] of before) if (!list.some((x) => x.id === id)) entries.push(['deleted', old, diffFields(old, {}), 'Deleted']);
      for (const e of entries.slice(0, 40)) await log(req, ...e);
      await dropUnused(existing, await Model.find());
      await done(res, { items: (await Model.find().sort('order')).map(toItem) });
    },
  };
}
