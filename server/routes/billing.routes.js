import express from "express"

import isAuth from "../middlewares/isAuth.js"
import { billing } from "../controllers/billing.controller.js"
import { confirmCheckout } from "../controllers/stripeWebhook.controller.js"


const billingRouter=express.Router()

billingRouter.post("/",isAuth,billing)
billingRouter.post("/confirm",isAuth,confirmCheckout)


export default billingRouter
