const mongoose = require("mongoose");

const ResultSchema = new mongoose.Schema({
  user: {
    type: String,
    required: true,
  },

  score: {
    type: Number,
    required: true,
  },

  won: {
    type: Boolean,
    required: true,
  },

  date: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model("Result", ResultSchema);
