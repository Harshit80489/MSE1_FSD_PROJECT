 require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors());

/* =========================
   MongoDB Connection
========================= */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

/* =========================
   Product Schema
========================= */

const productSchema = new mongoose.Schema({

    productName: {
        type: String,
        required: true
    },

    productCode: {
        type: String,
        required: true,
        unique: true
    },

    category: {
        type: String,
        required: true
    },

    supplierName: {
        type: String,
        required: true
    },

    quantityInStock: {
        type: Number,
        required: true,
        min: 0
    },

    reorderLevel: {
        type: Number,
        required: true,
        min: 1
    },

    unitPrice: {
        type: Number,
        required: true,
        min: 0
    },

    manufactureDate: {
        type: Date
    },

    productType: {
        type: String,
        enum: ["Perishable", "Non-Perishable"],
        required: true
    },

    status: {
        type: String,
        enum: ["Available", "Out of Stock"],
        default: "Available"
    }

}, { timestamps: true });

const Product = mongoose.model("Product", productSchema);

/* =========================
   POST - Add Product
========================= */

app.post("/products", async (req, res) => {

    try {

        const product = new Product(req.body);

        const savedProduct = await product.save();

        res.status(201).json({
            message: "Product added successfully",
            data: savedProduct
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});

/* =========================
   GET - All Products
========================= */

app.get("/products", async (req, res) => {

    try {

        const products = await Product.find();

        res.status(200).json(products);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

/* =========================
   GET - Product by ID
========================= */

app.get("/products/:id", async (req, res) => {

    try {

        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json(product);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

/* =========================
   PUT - Update Product
========================= */

app.put("/products/:id", async (req, res) => {

    try {

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product updated",
            data: updatedProduct
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});

/* =========================
   DELETE - Product
========================= */

app.delete("/products/:id", async (req, res) => {

    try {

        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

/* =========================
   SEARCH Product by Name
========================= */

app.get("/products/search", async (req, res) => {

    try {

        const name = req.query.name;

        const products = await Product.find({
            productName: { $regex: name, $options: "i" }
        });

        res.status(200).json(products);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

/* =========================
   FILTER by Category
========================= */

app.get("/products/category", async (req, res) => {

    try {

        const cat = req.query.cat;

        const products = await Product.find({
            category: { $regex: cat, $options: "i" }
        });

        res.status(200).json(products);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});

/* =========================
   Error Handling Middleware
========================= */

app.use((err, req, res, next) => {

    console.error(err.stack);

    res.status(500).json({
        message: "Internal Server Error"
    });

});

/* =========================
   Start Server
========================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});