import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET all suppliers
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM suppliers ORDER BY supplier_id"
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Failed to fetch suppliers:", err);
    res.status(500).json({ error: "Failed to fetch suppliers" });
  }
});

// ADD supplier with multiple purchases
router.post("/with-purchases", async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      supplier_name,
      phone,
      address,
      force_add_same_name = false,
      purchases,
    } = req.body;

    if (!supplier_name?.trim() || !phone?.trim() || !address?.trim()) {
      return res.status(400).json({
        error: "Supplier name, phone, and address are required",
      });
    }

    if (!Array.isArray(purchases) || purchases.length === 0) {
      return res.status(400).json({
        error: "At least one purchase row is required",
      });
    }

    const cleanSupplierName = supplier_name.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    // 1. Check exact duplicate: name + phone + address all match
    const exactDuplicate = await client.query(
      `
      SELECT supplier_id, supplier_name, phone, address
      FROM suppliers
      WHERE LOWER(TRIM(supplier_name)) = LOWER(TRIM($1))
        AND LOWER(TRIM(phone)) = LOWER(TRIM($2))
        AND LOWER(TRIM(address)) = LOWER(TRIM($3))
      LIMIT 1
      `,
      [cleanSupplierName, cleanPhone, cleanAddress]
    );

    if (exactDuplicate.rows.length > 0) {
      return res.status(409).json({
        type: "exact_duplicate",
        message: "This supplier already exists and cannot be added again.",
      });
    }

    // 2. Check same-name duplicate only
    const sameNameSupplier = await client.query(
      `
      SELECT supplier_id, supplier_name, phone, address
      FROM suppliers
      WHERE LOWER(TRIM(supplier_name)) = LOWER(TRIM($1))
      LIMIT 1
      `,
      [cleanSupplierName]
    );

    if (sameNameSupplier.rows.length > 0 && !force_add_same_name) {
      return res.status(409).json({
        type: "same_name_exists",
        message:
          "A supplier with this name already exists. Do you still want to add this supplier?",
      });
    }

    await client.query("BEGIN");

    // 3. Insert supplier
    const insertedSupplier = await client.query(
      `
      INSERT INTO suppliers (supplier_name, phone, address)
      VALUES ($1, $2, $3)
      RETURNING supplier_id, supplier_name, phone, address
      `,
      [cleanSupplierName, cleanPhone, cleanAddress]
    );

    const supplierId = insertedSupplier.rows[0].supplier_id;
    const insertedPurchases = [];

    // 4. Insert purchases
    for (const item of purchases) {
      const {
        ingredient_name,
        unit,
        brand_name,
        weight,
        selling_price,
        purchase_date,
        quantity,
        purchase_price,
      } = item;

      if (
        !ingredient_name?.trim() ||
        !unit?.trim() ||
        !brand_name?.trim() ||
        !weight?.trim() ||
        selling_price === "" ||
        !purchase_date ||
        quantity === "" ||
        purchase_price === ""
      ) {
        throw new Error("All purchase fields are required in every row");
      }

      const cleanIngredientName = ingredient_name.trim();
      const cleanUnit = unit.trim();
      const cleanBrandName = brand_name.trim();
      const cleanWeight = weight.trim();

      // ingredient
      let ingredientId;
      const existingIngredient = await client.query(
        `
        SELECT ingredient_id
        FROM ingredients
        WHERE LOWER(TRIM(ingredient_name)) = LOWER(TRIM($1))
        LIMIT 1
        `,
        [cleanIngredientName]
      );

      if (existingIngredient.rows.length > 0) {
        ingredientId = existingIngredient.rows[0].ingredient_id;

        await client.query(
          `
          UPDATE ingredients
          SET default_unit = COALESCE(default_unit, $1)
          WHERE ingredient_id = $2
          `,
          [cleanUnit, ingredientId]
        );
      } else {
        const insertedIngredient = await client.query(
          `
          INSERT INTO ingredients (ingredient_name, default_unit)
          VALUES ($1, $2)
          RETURNING ingredient_id
          `,
          [cleanIngredientName, cleanUnit]
        );

        ingredientId = insertedIngredient.rows[0].ingredient_id;
      }

      // brand
      let brandId;
      const existingBrand = await client.query(
        `
        SELECT brand_id
        FROM brands
        WHERE LOWER(TRIM(brand_name)) = LOWER(TRIM($1))
        LIMIT 1
        `,
        [cleanBrandName]
      );

      if (existingBrand.rows.length > 0) {
        brandId = existingBrand.rows[0].brand_id;
      } else {
        const insertedBrand = await client.query(
          `
          INSERT INTO brands (brand_name)
          VALUES ($1)
          RETURNING brand_id
          `,
          [cleanBrandName]
        );

        brandId = insertedBrand.rows[0].brand_id;
      }

      // product
      let productId;
      const existingProduct = await client.query(
        `
        SELECT product_id
        FROM products
        WHERE ingredient_id = $1
          AND brand_id = $2
          AND weight = $3
        LIMIT 1
        `,
        [ingredientId, brandId, cleanWeight]
      );

      if (existingProduct.rows.length > 0) {
        productId = existingProduct.rows[0].product_id;

        await client.query(
          `
          UPDATE products
          SET price = $1
          WHERE product_id = $2
          `,
          [selling_price, productId]
        );
      } else {
        const insertedProduct = await client.query(
          `
          INSERT INTO products (ingredient_id, brand_id, weight, price)
          VALUES ($1, $2, $3, $4)
          RETURNING product_id
          `,
          [ingredientId, brandId, cleanWeight, selling_price]
        );

        productId = insertedProduct.rows[0].product_id;
      }

      // purchase
      const insertedPurchase = await client.query(
        `
        INSERT INTO purchases (product_id, supplier_id, purchase_date, quantity, price)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
        `,
        [productId, supplierId, purchase_date, quantity, purchase_price]
      );

      insertedPurchases.push(insertedPurchase.rows[0]);
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Supplier and purchases added successfully",
      supplier: insertedSupplier.rows[0],
      purchases: insertedPurchases,
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to add supplier with purchases:", err);

    res.status(500).json({
      error: err.message || "Failed to add supplier with purchases",
    });
  } finally {
    client.release();
  }
});

export default router;