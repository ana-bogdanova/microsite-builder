import { Hono } from "hono";
import type { AppEnv } from "./env";
import { appRoutes } from "./routes/app";
import { configRoutes } from "./routes/config";
import { logoRoutes } from "./routes/logo";
import { loginRoutes } from "./routes/login";

const app = new Hono<AppEnv>();

app.route("/", loginRoutes);
app.route("/", configRoutes);
app.route("/", logoRoutes);
app.route("/", appRoutes);

export default app;
