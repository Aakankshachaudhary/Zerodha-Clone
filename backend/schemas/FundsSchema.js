const { Schema } = require("mongoose");

const FundsSchema = new Schema({
  accountId: {
    type: String,
    default: "DEMO001",
    unique: true
  },
  openingBalance: {
    type: Number,
    default: 50000
  },
  availableBalance: {
    type: Number,
    default: 50000
  },
  usedMargin: {
    type: Number,
    default: 0
  },
  totalPayin: {
    type: Number,
    default: 0
  },
  totalWithdraw: {
    type: Number,
    default: 0
  }
});

module.exports = { FundsSchema };