import "dotenv/config";
import express from "express";
import { promptEngine } from "./engine.js";
import morgan from "morgan";

const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_, res) => {
  res.json({
    status: 200,
    msg: "Server is Live!!!",
  });
});

app.post("/query", async (req, res) => {
  const { query, clarifications } = req.body;

  if (!query) {
    res.status(404).json({
      msg: "Query is required to use the engine!",
    });
  }
  const refinedPrompt = await promptEngine(query, clarifications);
  res.status(201).json({
    msg: "Prompt Generated Successfully!",
    prompt: refinedPrompt,
  });
});

app.listen(PORT, () =>
  console.log(`Server is Listening on http://localhost:${PORT}`)
);
