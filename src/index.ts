import { Hono } from "hono";
import type { AppEnv } from "./env";
import { appRoutes } from "./routes/app";
import { configRoutes } from "./routes/config";
import { loginRoutes } from "./routes/login";

const app = new Hono<AppEnv>();

app.route("/", loginRoutes);
app.route("/", configRoutes);
app.route("/", appRoutes);

export default app;
