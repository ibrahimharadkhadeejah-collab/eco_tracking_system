require("dotenv").config();
const app = require("./app");

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Eco Tracking System is running at http://localhost:${port}`);
});
