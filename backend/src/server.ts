import { env } from "./config/env.js";
import { app } from "./app.js";
import { startWorkers } from "./workers.js";

startWorkers();

app.listen(env.PORT, () => {
  console.log(`Moneo AI backend listening on http://localhost:${env.PORT}`);
});
