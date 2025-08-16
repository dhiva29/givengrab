const router = require('express').Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');

// POST /api/messages
router.post('/messages', auth, async (req,res)=>{
  const {receiverId, itemId, message} = req.body;
  const msg = await Message.create({
    senderId: req.user.id, receiverId, itemId, message, timestamp: new Date()
  });
  res.json(msg);
});

// GET /api/messages/:itemId
router.get('/messages/:itemId', auth, async (req,res)=>{
  const msgs = await Message.find({itemId: req.params.itemId}).sort({timestamp:1});
  res.json(msgs);
});

module.exports = router;
