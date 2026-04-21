const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: String,
  quantity: { type: Number, default: 0 },
  price: Number,
  supplier: String,
  expiryDate: Date
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);