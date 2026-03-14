import express from "express";
import db from "../config/db.js";

const router = express.Router();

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