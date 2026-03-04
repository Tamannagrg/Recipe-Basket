import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
})

// FORCE connection test
// pool.connect()
//   .then(client => {
//       console.log("Connected to the database");
//       client.release();
//   })
//   .catch(err => {
//       console.error("Database connection failed:", err);
//   });

// Just test once without closing the app
pool.query("SELECT 1")
  .then(() => console.log("Connected to the database"))
  .catch(err => console.error("Database connection failed:", err));

export default pool;