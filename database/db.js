import pkg from "pg";
const { Client } = pkg;

const database = new Client({
  user: "postgres.vtexbdqyvjqwhjpabejv",
  host: "aws-1-ap-south-1.pooler.supabase.com",
  database: "postgres",
  password: "AshXAnonymous77",
  port: 5432,
});

try {
  await database.connect();
  console.log("Connected to the database successfully");
} catch (error) {
  console.error("Database connection failed:", error);
  process.exit(1);
}

export default database;
