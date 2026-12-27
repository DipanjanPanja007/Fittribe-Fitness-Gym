import { ZodError } from 'zod';
export const notFound = (_req, res) => res.status(404).json({ error: 'Not found' });
export const onError = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    console.warn(`${req.method} ${req.originalUrl} -> 400 invalid:`, err.issues.map((i) => `${i.path.join('.')} (${i.message})`).join('; '));
    return res.status(400).json({ error: 'Invalid input', fields: err.issues.map((i) => i.path.join('.')) });
  }
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  if (err.status) { console.warn(`${req.method} ${req.originalUrl} -> ${err.status} ${err.message}`); return res.status(err.status).json({ error: err.message }); }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
};
