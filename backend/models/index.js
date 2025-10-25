// models/index.js - mongoose models index
const mongoose = require('mongoose');
const User = require('./User');
const Pool = require('./pool');
const Stake = require('./stake');
const Trade = require('./trade');
const Task = require('./task');

module.exports = { mongoose, User, Pool, Stake, Trade, Task };
