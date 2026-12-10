import app from "./app";
import { env } from "./config/env";
import { startWebhookWorker } from "./modules/webhooks/webhooks.service";

app.listen(env.PORT, () => {
    startWebhookWorker();
    console.log(`Server is running on port ${env.PORT}`);
});