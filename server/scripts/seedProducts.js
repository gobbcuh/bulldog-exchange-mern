
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../src/config/db");
const Product = require("../src/models/Product");

const products = [
  {
    name: "NU Classic Bulldog Tee",
    category: "Apparel",
    price: 499,
    stock: 40,
    description:
      "Navy blue university-inspired T-shirt with yellow Bulldog Exchange branding.",
    has_sizes: true,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
  },
  {
    name: "NU Varsity Hoodie",
    category: "Apparel",
    price: 1250,
    stock: 25,
    description:
      "Comfortable navy blue hoodie with university-inspired varsity detailing.",
    has_sizes: true,
    sizes: ["S", "M", "L", "XL"],
  },
  {
    name: "NU University Polo Shirt",
    category: "Apparel",
    price: 699,
    stock: 30,
    description:
      "Classic collared polo shirt for a clean university-inspired look.",
    has_sizes: true,
    sizes: ["S", "M", "L", "XL", "XXL"],
  },
  {
    name: "NU Varsity Jacket",
    category: "Apparel",
    price: 1899,
    stock: 15,
    description:
      "Navy and yellow varsity-style jacket for Bulldog Exchange supporters.",
    has_sizes: true,
    sizes: ["S", "M", "L", "XL"],
  },
  {
    name: "Bulldog Embroidered Cap",
    category: "Accessories",
    price: 350,
    stock: 30,
    image: "/images/products/cap.jpg",
    description:
      "Adjustable cap with embroidered Bulldog-inspired detailing.",
    has_sizes: false,
    sizes: [],
  },
  {
    name: "NU ID Lace",
    category: "Accessories",
    price: 120,
    stock: 60,
    image: "/images/products/id-lace.jpg",
    description:
      "University-inspired identification card lanyard.",
    has_sizes: false,
    sizes: [],
  },
  {
    name: "NU Canvas Tote Bag",
    category: "Accessories",
    price: 299,
    stock: 35,
    description:
      "Reusable canvas tote bag for books and everyday essentials.",
    has_sizes: false,
    sizes: [],
  },
  {
    name: "NU Stainless Tumbler",
    category: "Drinkware",
    price: 599,
    stock: 20,
    image: "/images/products/tumbler.jpg",
    description:
      "Reusable stainless steel tumbler with Bulldog Exchange branding.",
    has_sizes: false,
    sizes: [],
  },
  {
    name: "NU Spiral Notebook",
    category: "Stationery",
    price: 149,
    stock: 50,
    image: "/images/products/spiral-notebook.jpg",
    description:
      "Spiral-bound notebook for classes, notes, and everyday writing.",
    has_sizes: false,
    sizes: [],
  },
  {
    name: "Bulldog Sticker Pack",
    category: "Stationery",
    price: 99,
    stock: 75,
    image: "/images/products/sticker-pack.jpg",
    description:
      "Assorted university-inspired stickers for laptops and notebooks.",
    has_sizes: false,
    sizes: [],
  },
];

async function seedProducts() {
  try {
    await connectDB();

    const names = products.map((product) => product.name);

    const existingProducts = await Product.find({
      name: { $in: names },
    })
      .select("name image")
      .lean();

    const existingByName = new Map(
      existingProducts.map((product) => [
        product.name,
        product,
      ])
    );

    let updatedImages = 0;

    for (const product of products) {
      const existingProduct = existingByName.get(product.name);

      if (product.image && existingProduct && !existingProduct.image) {
        const result = await Product.updateOne(
          {
            name: product.name,
            image: { $in: ["", null] },
          },
          {
            $set: { image: product.image },
          }
        );

        updatedImages += result.modifiedCount;
      }
    }

    const existingNames = new Set(existingByName.keys());
    const newProducts = products.filter(
      (product) => !existingNames.has(product.name)
    );

    if (newProducts.length === 0) {
      console.log("All sample products already exist.");
      if (updatedImages > 0) {
        console.log(`Added images to ${updatedImages} existing products.`);
      }
      return;
    }

    const insertedProducts = await Product.insertMany(
      newProducts,
      { ordered: true }
    );

    console.log(
      `Inserted ${insertedProducts.length} sample products.`
    );

    if (updatedImages > 0) {
      console.log(`Added images to ${updatedImages} existing products.`);
    }

    console.log(
      insertedProducts.map((product) => product.name)
    );
  } catch (error) {
    console.error("Product seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
