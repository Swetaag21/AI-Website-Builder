import stripe from "../config/stripe.js"
import User from "../models/user.model.js"
import { PLANS } from "../config/plan.js"

// Retrieve the latest payment state for both webhook and browser returns.
export async function fulfillCheckout(id, owner) {
    const session = await stripe.checkout.sessions.retrieve(id, {
        expand: ["payment_intent.latest_charge"]
    })
    const {userId, plan, credits} = session.metadata || {}
    const pack = PLANS[plan]
    const charge = session.payment_intent?.latest_charge
    if (owner && userId !== owner) return false
    if (!userId || !pack?.price || Number(credits) !== pack.credits ||
        session.mode !== "payment" || session.status !== "complete" ||
        session.payment_status !== "paid" || session.currency !== "inr" ||
        session.amount_total !== pack.price * 100 || !charge?.paid ||
        charge.amount_refunded !== 0 || charge.disputed) return false

    // Claim the session and increment the balance in the same database write.
    const result = await User.updateOne(
        {_id:userId, creditedSessions:{$ne:id}},
        {$inc:{credits:pack.credits}, $set:{plan}, $addToSet:{creditedSessions:id}}
    )
    return result.modifiedCount === 1 || Boolean(await User.exists({_id:userId, creditedSessions:id}))
}

export async function confirmCheckout(req, res) {
    const id = req.body?.sessionId
    if (!req.user || typeof id !== "string" || !/^cs_(test|live)_[a-zA-Z0-9]+$/.test(id))
        return res.sendStatus(400)
    try {
        const ok = await fulfillCheckout(id, String(req.user._id))
        return res.sendStatus(ok ? 200 : 400)
    } catch (error) {
        console.error("Checkout confirmation failed", error.name, error.code)
        return res.sendStatus(503)
    }
}

export async function stripeWebhook(req, res) {
    let event
    try {
        event = stripe.webhooks.constructEvent(req.body, req.headers["stripe-signature"],
            process.env.STRIPE_WEBHOOK_SECRET)
    } catch {
        return res.sendStatus(400)
    }
    if (["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)
        && event.data.object.payment_status === "paid" && event.data.object.metadata?.userId) {
        if (!await fulfillCheckout(event.data.object.id)) return res.sendStatus(422)
    }
    return res.json({received:true})
}
