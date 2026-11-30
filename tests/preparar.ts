import "dotenv/config";

// Los tests usan siempre la base de pruebas.
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
