// db/connection.js
const mongoose = require('mongoose');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://hytechcitysoftware_db_user:<PASSWORD>@cluster0.ple8y0v.mongodb.net/hysmartearn?retryWrites=true&w=majority';

async function connect() {
  if (mongoose.connection.readyState === 1) return mongoose;
  await mongoose.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  console.log('Connected to MongoDB');
  return mongoose;
}

module.exports = { connect };
