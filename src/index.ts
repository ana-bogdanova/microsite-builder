import { Hono } from "hono";
import type { AppEnv } from "./env";
import { appRoutes } from "./routes/app";
import { loginRoutes } from "./routes/login";
import { renderRoutes } from "./routes/render";

const app = new Hono<AppEnv>();

app.route("/", loginRoutes);
app.route("/", renderRoutes);
app.route("/", appRoutes);

export default app;
