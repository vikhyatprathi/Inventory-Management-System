const express = require("express");
const router = express.Router();
const Product = require("../models/Product");


// ✅ GET all products + analytics
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    // 🔥 ADVANCED ANALYTICS
    let lowStock = 0;
    let outOfStock = 0;
    let expiringSoon = 0;

    const today = new Date();

    products.forEach(p => {
      if (p.quantity === 0) outOfStock++;
      else if (p.quantity < 5) lowStock++;

      // expiry logic
      if (p.expiryDate) {
        const diffDays = (new Date(p.expiryDate) - today) / (1000 * 60 * 60 * 24);
        if (diffDays <= 7 && diffDays >= 0) expiringSoon++;
      }
    });

    res.json({
      products,
      analytics: {
        total: products.length,
        lowStock,
        outOfStock,
        expiringSoon
      }
    });

  } catch (err) {
    res.status(500).json({ msg: "Error fetching products" });
  }
});


// ✅ ADD product (with expiry support)
router.post("/", async (req, res) => {
  try {
    const { name, quantity, expiryDate } = req.body;

    if (!name || quantity === undefined) {
      return res.status(400).json({ msg: "Missing fields" });
    }

    const newProduct = new Product({
      name,
      quantity,
      expiryDate
    });

    await newProduct.save();
    res.json(newProduct);

  } catch (err) {
    res.status(500).json({ msg: "Error adding product" });
  }
});


// ✏️ UPDATE product
router.put("/:id", async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ msg: "Product not found" });
    }

    res.json(updated);

  } catch (err) {
    res.status(500).json({ msg: "Error updating product" });
  }
});


// 🗑️ DELETE product
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ msg: "Product not found" });
    }

    res.json({ msg: "Product deleted successfully" });

  } catch (err) {
    res.status(500).json({ msg: "Error deleting product" });
  }
});


// 🔥 NEW: ANALYTICS ENDPOINT
router.get("/analytics/summary", async (req, res) => {
  try {
    const products = await Product.find();

    let totalValue = 0;
    let lowStock = 0;

    products.forEach(p => {
      totalValue += (p.price || 0) * p.quantity;
      if (p.quantity < 5) lowStock++;
    });

    res.json({
      totalProducts: products.length,
      totalValue,
      lowStock
    });

  } catch (err) {
    res.status(500).json({ msg: "Analytics error" });
  }
});

module.exports = router;