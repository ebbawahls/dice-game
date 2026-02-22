const Result = require("../models/resultModel");

const getAllResults = async (req, res) => {
  try {
    const results = await Result.find();
    return res.status(200).json(results);
  } catch (error) {
    return res.status(500).json({
      error: error.message,
    });
  }
};

module.exports = {
  getAllResults,
};
