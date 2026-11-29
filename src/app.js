import express from "express"
import v1Routes from "./routes/index.js"

export const app = express()

app.use(express.json());




app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "koboLedger-api",
  });
});


app.get("/health", (req, res) => {
  res.json({
    "status": "ok",
    "service": "koboLedger-api",
    "timestamp": new Date().toISOString()
  });
});


app.use('/api/v1', v1Routes);





app.use((req, res) => {
  res.status(404).json({
    "success": false,
    "message": `Route with path: ${req.originalUrl} not found`
  })
})













