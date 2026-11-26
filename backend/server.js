import express from "express";
import cors from "cors";
import apiRouter from "./routes/api.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/healthz", (req, res) => {
    res.json({ status: "OK" });
});

app.use("/api", apiRouter);

// Si une erreur n'est pas gérée, on renvoie juste 500 (pas de stacktrace au client)
app.use((error, req, res, next) => {
    console.error(error);
    res.sendStatus(500);
});

app.listen(3000, () => console.log("Server listening on port 3000"));
