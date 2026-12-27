import mongoose from 'mongoose';
import Offer from '../models/Offer.js';
import PublishState from '../models/PublishState.js';
import { publish } from './publisher.service.js';
import { logSystem } from './activity.service.js';
import { nextDelay } from '../utils/offerTimer.js';
/*
  OFFER EXPIRY (three layers, so an ended offer never stays visible):
   1. While the server is awake: a timer fires at the exact end time and a check runs every minute. It deletes the ended
      offer from the database, writes a line in the activity log and publishes content.json again WITHOUT it.
   2. MongoDB's own TTL index (models/Offer.js) deletes the offer within about a minute even if the server is asleep.
   3. The website also checks the end time in the visitor's browser, so an ended offer is hidden at once, even from an old file.
  If the server was asleep, the published file is cleaned the next time the server wakes up (publish state remembers the
  earliest end time that is still inside the published file).
*/
let timer = null;
let running = false;

export async function expireOffers() {
  if (running) return;
  running = true;
  try {
    const now = new Date();
    const ended = await Offer.find({ expiresAt: mongoose.trusted({ $lte: now }) });
    for (const o of ended) {
      await Offer.deleteOne({ _id: o._id });
      await logSystem({ action: 'deleted', area: 'offers', target: o.title || o.id, summary: `Offer "${o.title || o.id}" ended and was removed automatically`, changes: [{ field: 'expiresAt', from: o.expiresAt.toISOString(), to: '' }] });
    }
    const state = await PublishState.findById('state');
    const fileIsStale = state?.offerExpiresAt && state.offerExpiresAt <= now; // the published file still holds an ended offer
    if (ended.length || fileIsStale) await publish();                          // rebuild content.json without it
  } catch (e) { console.error('Offer expiry check failed:', e.message); }
  running = false;
  await scheduleOfferExpiry();
}

// Plans a timer for the next end time. Called when the server starts, after every offer change and after every check.
export async function scheduleOfferExpiry() {
  try {
    clearTimeout(timer);
    const next = await Offer.findOne().sort('expiresAt');
    if (!next) return;
    timer = setTimeout(expireOffers, nextDelay(next.expiresAt));
    timer.unref?.(); // never keeps the server alive on its own
  } catch (e) { console.error('Could not plan the offer expiry timer:', e.message); }
}

// Call once when the server starts: checks now, then every minute (this also covers a server that was asleep).
export function startOfferExpiry() {
  expireOffers();
  setInterval(expireOffers, 60_000).unref?.();
}
