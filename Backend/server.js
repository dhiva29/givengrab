require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');


console.log('Loading server.js');
app.get('/health', (req,res)=>res.json({ok:true,time:new Date().toISOString()}));
app.listen(PORT, () => console.log(`Server running on ${PORT}. Try http://localhost:${PORT}/health`));


const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URL = process.env.MONGO_URL;
const PORT = process.env.PORT || 4000;

// Add this line to confirm starting
console.log("Starting server.js ...");

// Connect to MongoDB and log the result
mongoose.connect(MONGO_URL)
  .then(() => {
    console.log('Mongo connected');
  })
  .catch((err) => {
    console.error('Mongo connection error:', err);
  });

app.get("/", (req, res) => {
  res.send("Backend running!");
});

app.listen(PORT, () => console.log(`Server running on ${PORT}`));
