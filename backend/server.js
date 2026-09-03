require("dotenv").config();

const app = require("./src/app");

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(
    `🚀 AI Shopping Agent backend running at http://localhost:5001`
  );
});