import pkg from "pg";
const { Pool } = pkg;

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required.");
}

const database = new Pool({ connectionString });

database.on("error", (error) => {
  console.error("Idle database connection failed:", error.code ?? error.name);
});

try {
  await database.query("SELECT 1");
  console.log("Connected to the database successfully");
} catch (error) {
  console.error("Database connection failed:", error.code ?? error.name);
  process.exit(1);
}

export default database;
