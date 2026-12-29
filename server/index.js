// import express from "express"
// import dotenv from "dotenv"
// dotenv.config()
// import connectDb from "./config/db.js"
// import authRouter from "./routes/auth.routes.js"
// import cookieParser from "cookie-parser"
// import cors from "cors"
// import userRouter from "./routes/user.routes.js"
// import websiteRouter from "./routes/website.routes.js"
// import billingRouter from "./routes/billing.routes.js"
// import { stripeWebhook } from "./controllers/stripeWebhook.controller.js"

// const app=express()

// app.post("/api/stripe/webhook",express.raw({type:"application/json"}),stripeWebhook)
// const port=process.env.PORT || 5000
// app.use(express.json())
// app.use(cookieParser())
// app.use(cors({
//     origin:"http://localhost:5173",
//     credentials:true
// }))
// app.use("/api/auth",authRouter)
// app.use("/api/user",userRouter)
// app.use("/api/website",websiteRouter)
// app.use("/api/billing",billingRouter)


// app.listen(port,()=>{
//     console.log("server started")
//     connectDb()
// })
import "dotenv/config"
import mongoose from "mongoose"
import express from "express"
import path from "node:path"
import { fileURLToPath } from "node:url"
import connectDb from "./config/db.js"
import authRouter from "./routes/auth.routes.js"
import cookieParser from "cookie-parser"
import cors from "cors"
import userRouter from "./routes/user.routes.js"
import websiteRouter from "./routes/website.routes.js"
import billingRouter from "./routes/billing.routes.js"
import { stripeWebhook } from "./controllers/stripeWebhook.controller.js"

const app = express()
const port = process.env.PORT || 8000

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const clientDist = path.resolve(__dirname, "../client/dist")

app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhook
)

app.use(express.json())
app.use(cookieParser())

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}))

app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)
app.use("/api/website", websiteRouter)
app.use("/api/billing", billingRouter)

app.get("/api/health", (req, res) => {
  res.set("Cache-Control", "no-store").json({
    status: "ok",
    accountStore: mongoose.connection.readyState === 1 ? "ready" : "unavailable",
    sessions: process.env.JWT_SECRET?.trim() ? "configured" : "unavailable"
  })
})

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found" })
})

app.use(express.static(clientDist))

app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(clientDist, "index.html"))
})

app.listen(port, "0.0.0.0", () => {
  console.log(`Server started on port ${port}`)
  connectDb()
})
