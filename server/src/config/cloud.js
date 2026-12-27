import { env } from './env.js';
// Cloudinary layout: <folder>/gallery, <folder>/trainers and <folder>/content.json
export const MAX_IMAGES = 12;
export const MAX_BYTES = 800_000;
export const GALLERY = `${env.FOLDER}/gallery`;
export const TRAINERS = `${env.FOLDER}/trainers`;
