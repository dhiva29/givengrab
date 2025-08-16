const router = require('express').Router();
const auth = require('../middleware/auth');
const Item = require('../models/Item');
const multer = require('multer');
const { haversineKm } = require('../utils/geo');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now()+'-'+file.originalname.replace(/\s+/g,'_'))
});
const upload = multer({storage});

// GET /api/items
router.get('/items', async (req, res) => {
  const {category, lat, lng, radiusKm, mine} = req.query;
  let query = {};
  if (category) query.category = category;
  if (mine && req.headers.authorization) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = require('jsonwebtoken').verify(token, process.env.JWT_SECRET);
      query.userId = decoded.id;
    } catch {}
  }
  let items = await Item.find(query).sort({createdAt: -1}).limit(200);
  if (lat && lng && radiusKm) {
    const [latF, lngF, r] = [parseFloat(lat), parseFloat(lng), parseFloat(radiusKm)];
    items = items.filter(i =>
      i.coords && haversineKm(latF, lngF, i.coords.lat, i.coords.lng) <= r
    );
  }
  res.json(items);
});

// POST /api/items
router.post('/items', auth, upload.single('photo'), async (req, res) => {
  const {title, description, category, pickupTime, location, lat, lng} = req.body;
  const data = {
    userId: req.user.id,
    title, description, category,
    pickupTime: new Date(pickupTime),
    location,
    coords: {lat: lat ? parseFloat(lat) : undefined, lng: lng ? parseFloat(lng) : undefined},
    createdAt: new Date()
  };
  if (req.file) data.photoUrl = '/uploads/' + req.file.filename;
  const item = await Item.create(data);
  res.json(item);
});

// GET /api/items/:id
router.get('/items/:id', async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({error:'Not found'});
  res.json(item);
});

// PUT/DELETE for user's posts
router.put('/items/:id', auth, async (req,res)=>{
  const item = await Item.findById(req.params.id);
  if (!item || String(item.userId) !== req.user.id)
    return res.status(403).json({error:'Forbidden'});
  Object.assign(item, req.body);
  await item.save();
  res.json(item);
});
router.delete('/items/:id', auth, async (req,res)=>{
  const item = await Item.findById(req.params.id);
  if (!item || String(item.userId) !== req.user.id)
    return res.status(403).json({error:'Forbidden'});
  await item.deleteOne();
  res.json({ok:true});
});

module.exports = router;
