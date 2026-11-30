import pkg from "pg";
const { Pool } = pkg;

const database = new Pool({
  user: "postgres.vtexbdqyvjqwhjpabejv",
  host: "aws-1-ap-south-1.pooler.supabase.com",
  database: "postgres",
  password: "AshXAnonymous77",
  port: 5432,
});

database.on("error", (error) => {
  console.error("Idle database connection failed:", error.message);
});

try {
  await database.query("SELECT 1");
  console.log("Connected to the database successfully");
} catch (error) {
  console.error("Database connection failed:", error);
  process.exit(1);
}

export default database;
