import express from "express";
import pool from "../config/db.js";

const router = express.Router();

// GET purchase history
router.get("/purchases", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        pu.purchase_id,
        pu.product_id,
        pu.supplier_id,
        i.ingredient_name,
        b.brand_name,
        p.weight,
        p.price AS selling_price,
        pu.price AS purchase_price,
        pu.quantity,
        s.supplier_name,
        s.phone,
        s.address,
        pu.purchase_date
      FROM purchases pu
      JOIN products p ON pu.product_id = p.product_id
      JOIN ingredients i ON p.ingredient_id = i.ingredient_id
      JOIN brands b ON p.brand_id = b.brand_id
      JOIN suppliers s ON pu.supplier_id = s.supplier_id
      ORDER BY pu.purchase_date DESC, pu.purchase_id DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Failed to fetch purchases:", err);
    res.status(500).json({ error: "Failed to fetch purchases" });
  }
});

// GET purchase form data
router.get("/purchase-form-data", async (req, res) => {
  try {
    const [ingredients, brands, suppliers, products] = await Promise.all([
      pool.query(`
        SELECT ingredient_id, ingredient_name, default_unit
        FROM ingredients
        ORDER BY ingredient_name
      `),
      pool.query(`
        SELECT brand_id, brand_name
        FROM brands
        ORDER BY brand_name
      `),
      pool.query(`
        SELECT supplier_id, supplier_name, phone, address
        FROM suppliers
        ORDER BY supplier_name
      `),
      pool.query(`
        SELECT
          p.product_id,
          i.ingredient_name,
          b.brand_name,
          p.weight,
          p.price
        FROM products p
        JOIN ingredients i ON p.ingredient_id = i.ingredient_id
        JOIN brands b ON p.brand_id = b.brand_id
        ORDER BY i.ingredient_name, b.brand_name, p.weight
      `)
    ]);

    res.json({
      ingredients: ingredients.rows,
      brands: brands.rows,
      suppliers: suppliers.rows,
      products: products.rows
    });
  } catch (err) {
    console.error("Failed to fetch purchase form data:", err);
    res.status(500).json({ error: "Failed to fetch purchase form data" });
  }
});

// ADD purchase
router.post("/purchases", async (req, res) => {
  const client = await pool.connect();

  try {
    console.log("REQ BODY:", req.body);
    
    const {
      ingredient_name,
      unit,
      brand_name,
      weight,
      selling_price,
      supplier_mode,
      supplier_id,
      supplier_name,
      phone,
      address,
      purchase_date,
      quantity,
      purchase_price
    } = req.body;

    await client.query("BEGIN");

    // 1. find or insert ingredient
    let ingredientId;
    const existingIngredient = await client.query(
      `
      SELECT ingredient_id
      FROM ingredients
      WHERE LOWER(ingredient_name) = LOWER($1)
      LIMIT 1
      `,
      [ingredient_name.trim()]
    );

    if (existingIngredient.rows.length > 0) {
      ingredientId = existingIngredient.rows[0].ingredient_id;
    } else {
      const insertedIngredient = await client.query(
        `
        INSERT INTO ingredients (ingredient_name, default_unit)
        VALUES ($1, $2)
        RETURNING ingredient_id
        `,
        [ingredient_name.trim(), unit || null]
      );
      ingredientId = insertedIngredient.rows[0].ingredient_id;
    }

    // 2. find or insert brand
    let brandId;
    const existingBrand = await client.query(
      `
      SELECT brand_id
      FROM brands
      WHERE LOWER(brand_name) = LOWER($1)
      LIMIT 1
      `,
      [brand_name.trim()]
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
        [brand_name.trim()]
      );
      brandId = insertedBrand.rows[0].brand_id;
    }

    // 3. find existing product by ingredient + brand + weight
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
      [ingredientId, brandId, weight]
    );

    if (existingProduct.rows.length > 0) {
      productId = existingProduct.rows[0].product_id;

      // update latest selling price for the product
      await client.query(
        `
        UPDATE products
        SET price = $1
        WHERE product_id = $2
        `,
        [selling_price, productId]
      );
    } else {
      // create new product only if combination is new
      const insertedProduct = await client.query(
        `
        INSERT INTO products (ingredient_id, brand_id, weight, price)
        VALUES ($1, $2, $3, $4)
        RETURNING product_id
        `,
        [ingredientId, brandId, weight, selling_price]
      );
      productId = insertedProduct.rows[0].product_id;
    }

    // 4. find or insert supplier
    let finalSupplierId;

    if (supplier_mode === "existing") {
      if (!supplier_id) {
        throw new Error("Please select an existing supplier");
      }

      finalSupplierId = supplier_id;
    } else {
      if (!supplier_name?.trim() || !phone?.trim() || !address?.trim()) {
        throw new Error("Supplier name, phone, and address are required for a new supplier");
      }

      const existingSupplier = await client.query(
        `
        SELECT supplier_id
        FROM suppliers
        WHERE LOWER(TRIM(supplier_name)) = LOWER(TRIM($1))
        LIMIT 1
        `,
        [supplier_name]
      );

      if (existingSupplier.rows.length > 0) {
        finalSupplierId = existingSupplier.rows[0].supplier_id;
      } else {
        const insertedSupplier = await client.query(
          `
          INSERT INTO suppliers (supplier_name, phone, address)
          VALUES ($1, $2, $3)
          RETURNING supplier_id
          `,
          [supplier_name.trim(), phone.trim(), address.trim()]
        );

        finalSupplierId = insertedSupplier.rows[0].supplier_id;
      }
    }

    // 5. always insert a new purchase history row
    const insertedPurchase = await client.query(
      `
      INSERT INTO purchases (product_id, supplier_id, purchase_date, quantity, price)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      `,
      [productId, finalSupplierId, purchase_date, quantity, purchase_price]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Purchase added successfully",
      purchase: insertedPurchase.rows[0]
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to add purchase:", err);
  
    res.status(500).json({
      error: err.message || "Failed to add purchase"
    });
  } finally {
    client.release();
  }
});

// EDIT purchase row + selling price
router.put("/purchases/:purchase_id", async (req, res) => {
  const purchaseId = parseInt(req.params.purchase_id, 10);
  const {
    supplier_id,
    purchase_date,
    quantity,
    purchase_price,
    selling_price
  } = req.body;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const purchaseResult = await client.query(
      `
      SELECT product_id
      FROM purchases
      WHERE purchase_id = $1
      `,
      [purchaseId]
    );

    if (purchaseResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Purchase not found" });
    }

    const productId = purchaseResult.rows[0].product_id;

    const updatedPurchase = await client.query(
      `
      UPDATE purchases
      SET supplier_id = $1,
          purchase_date = $2,
          quantity = $3,
          price = $4
      WHERE purchase_id = $5
      RETURNING *
      `,
      [supplier_id, purchase_date, quantity, purchase_price, purchaseId]
    );

    const updatedProduct = await client.query(
      `
      UPDATE products
      SET price = $1
      WHERE product_id = $2
      RETURNING *
      `,
      [selling_price, productId]
    );

    await client.query("COMMIT");

    res.json({
      message: "Purchase updated successfully",
      purchase: updatedPurchase.rows[0],
      product: updatedProduct.rows[0]
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to update purchase:", err);
    res.status(500).json({ error: "Failed to update purchase" });
  } finally {
    client.release();
  }
});

export default router;