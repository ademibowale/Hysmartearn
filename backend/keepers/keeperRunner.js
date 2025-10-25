// backend/keepers/keeperRunner.js
// Simple server-side Keeper-like automation using node-cron.
// This script runs periodic checks (e.g., update earnings, check vaults) and can be run by PM2 or Docker cron.
const cron = require('node-cron');
const axios = require('axios');
const { connect } = require('../db/connection');
const { User } = require('../models');
require('dotenv').config();

async function performTask() {
  try {
    console.log('Keeper task running - checking users and vaults...');
    await connect();
    // Example task: log number of users and update a placeholder timestamp
    const ucount = await User.countDocuments();
    console.log('User count:', ucount);
    // Placeholder: you could call Yearn/Compound APIs and write results to DB here
  } catch (e) {
    console.error('Keeper task error', e.message);
  }
}

// Schedule: run every hour
cron.schedule('0 * * * *', () => {
  performTask();
});

// Also perform immediately when started
performTask();

module.exports = { performTask };
