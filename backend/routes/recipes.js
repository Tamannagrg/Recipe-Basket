import express from "express";
import db from "../config/db.js";

const router = express.Router();

/*Get recipes details */
router.get("/:id", async (req, res) => {
  const recipeId = req.params.id;

  try {

    const recipeQuery = `
      SELECT * FROM recipes
      WHERE recipe_id = $1
    `;

    const ingredientsQuery = `
      SELECT 
        ri.ingredient_id,
        i.ingredient_name, 
        ri.quantity, 
        ri.unit
      FROM recipe_ingredients ri
      JOIN ingredients i 
      ON ri.ingredient_id = i.ingredient_id
      WHERE ri.recipe_id = $1
    `;

    const stepsQuery = `
      SELECT step_number, instruction
      FROM recipe_steps
      WHERE recipe_id = $1
      ORDER BY step_number
    `;

    const nutritionQuery = `
      SELECT calories, fat, saturated_fat, carbohydrates, sugar, fiber, protein, cholesterol, sodium
      FROM nutrition
      WHERE recipe_id = $1
    `;

    const recipe = await db.query(recipeQuery, [recipeId]);
    const ingredients = await db.query(ingredientsQuery, [recipeId]);
    const steps = await db.query(stepsQuery, [recipeId]);
    const nutrition = await db.query(nutritionQuery, [recipeId]);

    res.json({
      recipe: recipe.rows[0],
      ingredients: ingredients.rows,
      steps: steps.rows,
      nutrition: nutrition.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json(error);
  }
});

/* Get every recipes */
router.get("/", (req, res) => {

  const sql = `
    SELECT 
      r.recipe_id,
      r.recipe_name,
      r.image,
      c.category_name
    FROM recipes r
    LEFT JOIN recipe_categories rc ON r.recipe_id = rc.recipe_id
    LEFT JOIN categories c ON rc.category_id = c.category_id
    ORDER BY r.recipe_id
  `;

  db.query(sql, (err, results) => {

    if (err) {
      console.error(err);
      return res.status(500).json(err);
    }

    const recipesMap = {};

    results.rows.forEach(row => {

      if (!recipesMap[row.recipe_id]) {
        recipesMap[row.recipe_id] = {
          id: row.recipe_id,
          name: row.recipe_name,
          image: row.image,
          categories: []
        };
      }

      if (row.category_name) {
        recipesMap[row.recipe_id].categories.push(row.category_name);
      }

    });

    const recipes = Object.values(recipesMap);

    res.json(recipes);

  });

});

export default router;