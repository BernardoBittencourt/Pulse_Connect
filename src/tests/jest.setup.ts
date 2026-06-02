import dotenv from "dotenv";
import path from "path";

const envFile = path.resolve(__dirname, "../../.env.test");
dotenv.config({ path: envFile });
