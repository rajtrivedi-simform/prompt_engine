import "dotenv/config";
import express from "express";
import { promptEngine } from "./engine.js";

const PORT = process.env.PORT || 3000;

const app = express();

app.use(express.json());

app.get("/", (_, res) => {
  res.json({
    status: 200,
    msg: "Server is Live!!!",
  });
});

app.post("/query", async (req, res) => {
  const { query } = req.body;

  if (!query) {
    res.status(404).json({
      msg: "Query is required to use the engine!",
    });
  }

  res.status(201).json({
    msg: "Prompt Generated Successfully!",
  });
});

app.listen(PORT, () =>
  console.log(`Server is Listening on http://localhost:${PORT}`)
);
