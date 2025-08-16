const router = require('express').Router();
const mongoose = require('mongoose');

router.get('/uploads/:id', async (req,res)=>{
  try{
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {bucketName:'uploads'});
    const _id = new mongoose.Types.ObjectId(req.params.id);
    res.set('Content-Type','application/octet-stream');
    bucket.openDownloadStream(_id).on('error', ()=> res.sendStatus(404)).pipe(res);
  }catch(e){ res.sendStatus(500); }
});

module.exports = router;
