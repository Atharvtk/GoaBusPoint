import { searchStops, getStopById, getRouteStops } from '../models/stopModel.js';

export async function search(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 1) return res.json([]);
    res.json(await searchStops(q));
  } catch (error) { next(error); }
}

export async function details(req, res, next) {
  try {
    const stop = await getStopById(Number(req.params.id));
    if (!stop) return res.status(404).json({ message: 'Stop not found' });
    res.json(stop);
  } catch (error) { next(error); }
}

export async function route(req, res, next) {
  try {
    const direction = req.query.direction || 'mapusa_to_casarvarnem';
    const allowed = ['mapusa_to_casarvarnem', 'casarvarnem_to_mapusa'];
    if (!allowed.includes(direction)) {
      return res.status(400).json({ message: 'Invalid route direction' });
    }
    res.json(await getRouteStops(direction));
  } catch (error) { next(error); }
}
