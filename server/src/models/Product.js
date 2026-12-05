
const mongoose = require("mongoose");

const sizeStockSchema = new mongoose.Schema(
  {
    size: {
      type: String,
      required: true,
      trim: true,
    },
    stock: {
      type: Number,
      required: true,
      min: [0, "Stock cannot be negative"],
      validate: {
        validator: Number.isSafeInteger,
        message: "Stock must be a whole number",
      },
    },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 150,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },

    stock: {
      type: Number,
      required: [true, "Stock is required"],
      min: [0, "Stock cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number",
      },
    },

    image: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    has_sizes: {
      type: Boolean,
      default: false,
    },

    sizes: {
      type: [String],
      default: [],
      set(value) {
        if (typeof value === "string") {
          return value
            .split(",")
            .map((size) => size.trim())
            .filter(Boolean);
        }

        return Array.isArray(value)
          ? value.map((size) => String(size).trim()).filter(Boolean)
          : [];
      },
    },

    size_stock: {
      type: [sizeStockSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = ret._id.toString();
        ret.is_out_of_stock = ret.stock <= 0;
        delete ret._id;
        return ret;
      },
    },
  }
);

productSchema.pre("validate", function () {
  if (!Array.isArray(this.size_stock)) {
    this.invalidate("size_stock", "Per-size stock must be a list");
    return;
  }

  if (this.size_stock.length === 0) {
    return;
  }

  if (!this.has_sizes) {
    this.invalidate(
      "size_stock",
      "Per-size stock can only be set for products with sizes"
    );
    return;
  }

  const inventorySizes = this.size_stock.map(
    (entry) => entry?.size
  );
  const uniqueInventorySizes = new Set(inventorySizes);

  if (
    uniqueInventorySizes.size !== inventorySizes.length ||
    this.sizes.length !== inventorySizes.length ||
    !this.sizes.every((size) =>
      uniqueInventorySizes.has(size)
    )
  ) {
    this.invalidate(
      "size_stock",
      "Per-size stock must be provided once for every available size"
    );
    return;
  }

  const totalStock = this.size_stock.reduce(
    (total, entry) => total + (entry?.stock ?? 0),
    0
  );

  if (!Number.isSafeInteger(totalStock)) {
    this.invalidate("stock", "Total stock exceeds the supported range");
    return;
  }

  this.stock = totalStock;
});

module.exports = mongoose.model("Product", productSchema);
