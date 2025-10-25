
const { Sequelize, DataTypes } = require('mongoose');
const url = process.env.POSTGRES_URL || ('sqlite:' + (process.env.SQLITE_FILE || './data/dev.sqlite'));
const mongoose = new Sequelize(url, { logging: false });

const User = mongoose.define('User', {
  uid: { type: DataTypes.STRING, unique: true },
  email: DataTypes.STRING,
  walletAddress: DataTypes.STRING,
  verified: { type: DataTypes.BOOLEAN, defaultValue: false }
});

const AffiliatePool = mongoose.define('AffiliatePool', {
  poolId: { type: DataTypes.STRING, unique:true },
  displayName: DataTypes.STRING,
  extraYieldPercent: DataTypes.FLOAT
});

const Earning = mongoose.define('Earning', {
  uid: DataTypes.STRING,
  source: DataTypes.STRING,
  amount: DataTypes.FLOAT,
  poolId: DataTypes.STRING,
  verifiedWalletBonus: { type: DataTypes.BOOLEAN, defaultValue: false }
});

const Ticket = mongoose.define('Ticket', {
  uid: DataTypes.STRING,
  email: DataTypes.STRING,
  subject: DataTypes.STRING,
  message: DataTypes.TEXT,
  status: { type: DataTypes.STRING, defaultValue: 'open' },
  emailSent: { type: DataTypes.BOOLEAN, defaultValue: false },
  emailSentAt: DataTypes.DATE
});

const TicketReply = mongoose.define('TicketReply', {
  ticketId: DataTypes.INTEGER,
  admin: DataTypes.STRING,
  reply: DataTypes.TEXT,
  emailSent: { type: DataTypes.BOOLEAN, defaultValue: false },
  emailSentAt: DataTypes.DATE

  admin: DataTypes.STRING,
  reply: DataTypes.TEXT
});

Ticket.hasMany(TicketReply, { foreignKey: 'ticketId', as: 'replies' });
TicketReply.belongsTo(Ticket, { foreignKey: 'ticketId' });

module.exports = { mongoose, User, AffiliatePool, Earning, Ticket, TicketReply };


// Market alert and delivery log models
const MarketAlert = mongoose.define('MarketAlert', {
  tokenId: DataTypes.STRING,
  symbol: DataTypes.STRING,
  price: DataTypes.FLOAT,
  change24: DataTypes.FLOAT,
  message: DataTypes.TEXT,
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});
const DeliveryLog = mongoose.define('DeliveryLog', {
  target: DataTypes.STRING, // user email or address or 'admin'
  channel: DataTypes.STRING, // email|telegram
  subject: DataTypes.STRING,
  success: { type: DataTypes.BOOLEAN, defaultValue: true },
  details: DataTypes.TEXT,
  createdAt: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
});
