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

    const nutrition = await pool.query(
      `SELECT
         calories,
         fat,
         saturated_fat,
         carbohydrates,
         sugar,
         fiber,
         protein,
         cholesterol,
         sodium
       FROM nutrition
       WHERE recipe_id = $1
       LIMIT 1`,
      [recipeId]
    );

    res.json({
      recipe: recipe.rows[0],
      categories: categories.rows,
      ingredients: ingredients.rows,
      steps: steps.rows,
      nutrition: nutrition.rows[0] || null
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
      steps,
      nutrition
    } = req.body;

    const parsedCategories = JSON.parse(categories || "[]");
    const parsedIngredients = JSON.parse(ingredients || "[]");
    const parsedSteps = JSON.parse(steps || "[]");
    const parsedNutrition = JSON.parse(nutrition || "{}");

    // VALIDATIONS
    if (!recipe_name?.trim()) {
      return res.status(400).json({ error: "Recipe name is required." });
    }

    if (!description?.trim()) {
      return res.status(400).json({ error: "Description is required." });
    }

    if (!cooking_time?.trim()) {
      return res.status(400).json({ error: "Cooking time is required." });
    }

    if (!base_servings || Number(base_servings) <= 0) {
      return res.status(400).json({ error: "Base servings must be greater than 0." });
    }

    if (!Array.isArray(parsedCategories) || parsedCategories.length === 0) {
      return res.status(400).json({ error: "At least one category must be selected." });
    }

    if (!Array.isArray(parsedIngredients) || parsedIngredients.length === 0) {
      return res.status(400).json({ error: "At least one ingredient is required." });
    }

    for (let i = 0; i < parsedIngredients.length; i++) {
      const item = parsedIngredients[i];

      const hasIngredient =
        item.ingredient_id || (item.ingredient_name && item.ingredient_name.trim());

      if (!hasIngredient) {
        return res.status(400).json({
          error: `Ingredient name is required in ingredient row ${i + 1}.`,
        });
      }

      if (
        item.quantity === "" ||
        item.quantity === null ||
        item.quantity === undefined ||
        Number(item.quantity) <= 0
      ) {
        return res.status(400).json({
          error: `Quantity must be greater than 0 in ingredient row ${i + 1}.`,
        });
      }

      if (!item.unit || !String(item.unit).trim()) {
        return res.status(400).json({
          error: `Unit is required in ingredient row ${i + 1}.`,
        });
      }
    }

    const validSteps = parsedSteps.filter(
      (step) => step.instruction && step.instruction.trim() !== ""
    );

    if (validSteps.length === 0) {
      return res.status(400).json({
        error: "At least one step with instruction is required.",
      });
    }

    const image = req.file ? `/uploads/recipes/${req.file.filename}` : null;

    await client.query("BEGIN");

    const insertedRecipe = await client.query(
      `INSERT INTO recipes
       (recipe_name, description, image, cooking_time, base_servings, author_name, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)
       RETURNING recipe_id`,
      [
        recipe_name.trim(),
        description.trim(),
        image,
        cooking_time.trim(),
        Number(base_servings),
        author_name?.trim() || null
      ]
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
        [recipeId, ingredientId, Number(item.quantity), item.unit.trim()]
      );
    }

    for (let i = 0; i < validSteps.length; i++) {
      await client.query(
        `INSERT INTO recipe_steps (recipe_id, step_number, instruction)
         VALUES ($1, $2, $3)`,
        [recipeId, i + 1, validSteps[i].instruction.trim()]
      );
    }

    await client.query(
      `INSERT INTO nutrition (
         recipe_id,
         calories,
         fat,
         saturated_fat,
         carbohydrates,
         sugar,
         fiber,
         protein,
         cholesterol,
         sodium
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        recipeId,
        parsedNutrition.calories === "" ? null : parsedNutrition.calories,
        parsedNutrition.fat === "" ? null : parsedNutrition.fat,
        parsedNutrition.saturated_fat === "" ? null : parsedNutrition.saturated_fat,
        parsedNutrition.carbohydrates === "" ? null : parsedNutrition.carbohydrates,
        parsedNutrition.sugar === "" ? null : parsedNutrition.sugar,
        parsedNutrition.fiber === "" ? null : parsedNutrition.fiber,
        parsedNutrition.protein === "" ? null : parsedNutrition.protein,
        parsedNutrition.cholesterol === "" ? null : parsedNutrition.cholesterol,
        parsedNutrition.sodium === "" ? null : parsedNutrition.sodium,
      ]
    );

    await client.query("COMMIT");

    res.status(201).json({
      message: "Recipe added successfully",
      recipe_id: recipeId
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Failed to add recipe:", err);
    res.status(500).json({ error: err.message || "Failed to add recipe" });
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
      steps,
      nutrition
    } = req.body;

    const parsedCategories = JSON.parse(categories || "[]");
    const parsedIngredients = JSON.parse(ingredients || "[]");
    const parsedSteps = JSON.parse(steps || "[]");
    const parsedNutrition = JSON.parse(nutrition || "{}");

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
    await client.query(`DELETE FROM nutrition WHERE recipe_id = $1`, [recipeId]);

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

    await client.query(
      `INSERT INTO nutrition (
         recipe_id,
         calories,
         fat,
         saturated_fat,
         carbohydrates,
         sugar,
         fiber,
         protein,
         cholesterol,
         sodium
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        recipeId,
        parsedNutrition.calories || null,
        parsedNutrition.fat || null,
        parsedNutrition.saturated_fat || null,
        parsedNutrition.carbohydrates || null,
        parsedNutrition.sugar || null,
        parsedNutrition.fiber || null,
        parsedNutrition.protein || null,
        parsedNutrition.cholesterol || null,
        parsedNutrition.sodium || null,
      ]
    );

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