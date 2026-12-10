import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";

import routes from "./routes";
import webhookRoutes from "./modules/webhooks/webhooks.routes";
import { errorMiddleware } from "./shared/middlewares/error.middleware";
import { swaggerSpec } from "./config/swagger";

const app = express();

app.use(cors());
app.use("/api/webhooks", express.raw({ type: "application/json", limit: "32kb" }), webhookRoutes);
app.use(express.json());
app.use("/api", routes);
app.use(errorMiddleware);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

export default app;