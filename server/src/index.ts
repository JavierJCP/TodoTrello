import { envs } from "./config/envs.js";
import { AppRoutes } from "./presentation/app.routes.js";
import { AppServer } from "./presentation/app.server.js";

const server = new AppServer({
  routes: AppRoutes.rotues,
  port: envs.PORT,
});

try {
  await server.start();
} catch (error) {
  console.error(error);
  process.exit(1);
}
