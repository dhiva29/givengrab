const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// /api/signup
router.post('/signup', async (req, res) => {
  const {name, email, password, location, coords} = req.body;
  if (await User.findOne({email})) return res.status(400).json({error:'Email already registered'});
  const hash = await bcrypt.hash(password, 10);
  const user = await User.create({name, email, password: hash, location, coords});
  const token = jwt.sign({id: user._id, email: user.email}, process.env.JWT_SECRET);
  res.json({token, user: {id: user._id, name: user.name, email: user.email}});
});

// /api/login
router.post('/login', async (req, res) => {
  const {email, password} = req.body;
  const user = await User.findOne({email});
  if (!user) return res.status(400).json({error:'Invalid credentials'});
  if (!await bcrypt.compare(password, user.password))
    return res.status(400).json({error:'Invalid credentials'});
  const token = jwt.sign({id: user._id, email: user.email}, process.env.JWT_SECRET);
  res.json({token, user: {id: user._id, name: user.name, email: user.email}});
});

module.exports = router;
