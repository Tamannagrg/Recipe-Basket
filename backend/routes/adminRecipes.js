import express from "express";
import pool from "../config/db.js";
import multer from "multer";
import fs from "fs";

const router = express.Router();

const uploadPath = "uploads/recipes";

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname.replace(/\s+/g, "-");
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

router.get("/recipes", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        recipe_id,
        recipe_name,
        cooking_time,
        author_name,
        created_at,
        updated_at
      FROM recipes
      ORDER BY recipe_id
    `);

    res.json(result.rows);
  } catch (err) {
    console.error("Failed to fetch recipes:", err);
    res.status(500).json({ error: "Failed to fetch recipes for admin" });
  }
});

router.get("/recipe-form-data", async (req, res) => {
  try {
    const [categories, ingredients] = await Promise.all([
      pool.query(`SELECT category_id, category_name FROM categories ORDER BY category_name`),
      pool.query(`SELECT ingredient_id, ingredient_name, default_unit FROM ingredients ORDER BY ingredient_name`)
    ]);

    res.json({
      categories: categories.rows,
      ingredients: ingredients.rows
    });
  } catch (err) {
    console.error("Failed to fetch recipe form data:", err);
    res.status(500).json({ error: "Failed to fetch recipe form data" });
  }
});

router.get("/recipes/:id", async (req, res) => {
  const recipeId = Number(req.params.id);

  try {
    const recipe = await pool.query(
      `SELECT *
       FROM recipes
       WHERE recipe_id = $1`,
      [recipeId]
    );

    if (recipe.rows.length === 0) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    const categories = await pool.query(
      `SELECT rc.category_id, c.category_name
       FROM recipe_categories rc
       JOIN categories c ON c.category_id = rc.category_id
       WHERE rc.recipe_id = $1
       ORDER BY c.category_name`,
      [recipeId]
    );

    const ingredients = await pool.query(
      `SELECT
         ri.recipe_ingredient_id,
         ri.ingredient_id,
         i.ingredient_name,
         ri.quantity,
         ri.unit
       FROM recipe_ingredients ri
       JOIN ingredients i ON i.ingredient_id = ri.ingredient_id
       WHERE ri.recipe_id = $1
       ORDER BY ri.recipe_ingredient_id`,
      [recipeId]
    );

    const steps = await pool.query(
      `SELECT step_id, step_number, instruction
       FROM recipe_steps
       WHERE recipe_id = $1
       ORDER BY step_number`,
      [recipeId]
    );

    res.json({
      recipe: recipe.rows[0],
      categories: categories.rows,
      ingredients: ingredients.rows,
      steps: steps.rows
    });
  } catch (err) {
    console.error("Failed to fetch recipe details:", err);
    res.status(500).json({ error: "Failed to fetch recipe details" });
  }
});

router.post("/recipes", upload.single("image"), async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      recipe_name,
      description,
      cooking_time,
      base_servings,
      author_name,
      categories,
      ingredients,
      steps
    } = req.body;

    const parsedCategories = JSON.parse(categories || "[]");
    const parsedIngredients = JSON.parse(ingredients || "[]");
    const parsedSteps = JSON.parse(steps || "[]");

    const image = req.file ? `/uploads/recipes/${req.file.filename}` : null;

    await client.query("BEGIN");

    const insertedRecipe = await client.query(
      `INSERT INTO recipes
       (recipe_name, description, image, cooking_time, base_servings, author_name, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)
       RETURNING recipe_id`,
      [recipe_name, description, image, cooking_time, base_servings, author_name]
    );

    const recipeId = insertedRecipe.rows[0].recipe_id;

    for (const categoryId of parsedCategories) {
      await client.query(
        `INSERT INTO recipe_categories (recipe_id, category_id)
         VALUES ($1, $2)`,
        [recipeId, categoryId]
      );
    }

    for (const item of parsedIngredients) {
      let ingredientId = item.ingredient_id;

      if (!ingredientId && item.ingredient_name) {
        const existingIngredient = await client.query(
          `SELECT ingredient_id
           FROM ingredients
           WHERE LOWER(ingredient_name) = LOWER($1)
           LIMIT 1`,
          [item.ingredient_name.trim()]
        );

        if (existingIngredient.rows.length > 0) {
          ingredientId = existingIngredient.rows[0].ingredient_id;
        } else {
          const insertedIngredient = await client.query(
            `INSERT INTO ingredients (ingredient_name, default_unit)
             VALUES ($1, $2)
             RETURNING ingredient_id`,
            [item.ingredient_name.trim(), item.unit || null]
          );
          ingredientId = insertedIngredient.rows[0].ingredient_id;
        }
      }

      await client.query(
        `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit)
         VALUES ($1, $2, $3, $4)`,
        [recipeId, ingredientId, item.quantity, item.unit]
      );
    }

    for (let i = 0; i < parsedSteps.length; i++) {
      await client.query(
        `INSERT INTO recipe_steps (recipe_id, step_number, instruction)
         VALUES ($1, $2, $3)`,
        [recipeId, i + 1, parsedSteps[i].instruction]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Recipe added successfully",
      recipe_id: recipeId
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to add recipe:", err);
    res.status(500).json({ error: "Failed to add recipe" });
  } finally {
    client.release();
  }
});

router.put("/recipes/:id", upload.single("image"), async (req, res) => {
  const recipeId = Number(req.params.id);
  const client = await pool.connect();

  try {
    const {
      recipe_name,
      description,
      cooking_time,
      base_servings,
      author_name,
      categories,
      ingredients,
      steps
    } = req.body;

    const parsedCategories = JSON.parse(categories || "[]");
    const parsedIngredients = JSON.parse(ingredients || "[]");
    const parsedSteps = JSON.parse(steps || "[]");

    const existingRecipe = await client.query(
      `SELECT image FROM recipes WHERE recipe_id = $1`,
      [recipeId]
    );

    if (existingRecipe.rows.length === 0) {
      return res.status(404).json({ error: "Recipe not found" });
    }

    const image = req.file
      ? `/uploads/recipes/${req.file.filename}`
      : existingRecipe.rows[0].image;

    await client.query("BEGIN");

    await client.query(
      `UPDATE recipes
       SET recipe_name = $1,
           description = $2,
           image = $3,
           cooking_time = $4,
           base_servings = $5,
           author_name = $6,
           updated_at = CURRENT_DATE
       WHERE recipe_id = $7`,
      [recipe_name, description, image, cooking_time, base_servings, author_name, recipeId]
    );

    await client.query(`DELETE FROM recipe_categories WHERE recipe_id = $1`, [recipeId]);
    await client.query(`DELETE FROM recipe_ingredients WHERE recipe_id = $1`, [recipeId]);
    await client.query(`DELETE FROM recipe_steps WHERE recipe_id = $1`, [recipeId]);

    for (const categoryId of parsedCategories) {
      await client.query(
        `INSERT INTO recipe_categories (recipe_id, category_id)
         VALUES ($1, $2)`,
        [recipeId, categoryId]
      );
    }

    for (const item of parsedIngredients) {
      let ingredientId = item.ingredient_id;

      if (!ingredientId && item.ingredient_name) {
        const existingIngredient = await client.query(
          `SELECT ingredient_id
           FROM ingredients
           WHERE LOWER(ingredient_name) = LOWER($1)
           LIMIT 1`,
          [item.ingredient_name.trim()]
        );

        if (existingIngredient.rows.length > 0) {
          ingredientId = existingIngredient.rows[0].ingredient_id;
        } else {
          const insertedIngredient = await client.query(
            `INSERT INTO ingredients (ingredient_name, default_unit)
             VALUES ($1, $2)
             RETURNING ingredient_id`,
            [item.ingredient_name.trim(), item.unit || null]
          );
          ingredientId = insertedIngredient.rows[0].ingredient_id;
        }
      }

      await client.query(
        `INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit)
         VALUES ($1, $2, $3, $4)`,
        [recipeId, ingredientId, item.quantity, item.unit]
      );
    }

    for (let i = 0; i < parsedSteps.length; i++) {
      await client.query(
        `INSERT INTO recipe_steps (recipe_id, step_number, instruction)
         VALUES ($1, $2, $3)`,
        [recipeId, i + 1, parsedSteps[i].instruction]
      );
    }

    await client.query("COMMIT");

    res.json({ message: "Recipe updated successfully" });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to update recipe:", err);
    res.status(500).json({ error: "Failed to update recipe" });
  } finally {
    client.release();
  }
});

export default router;