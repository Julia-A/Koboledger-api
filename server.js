import "dotenv/config";
import {app} from "./src/app.js"
const port = process.env.PORT || 3000;



app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
  console.log(`API URL: http://localhost:${port}`);
  console.log(`Swagger Docs: http://localhost:${port}/api-docs`);
  console.log(`OpenAPI JSON: http://localhost:${port}/api-docs.json`);
});
