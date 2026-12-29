import User from "../models/user.model.js"
import jwt from "jsonwebtoken"

const project = "aiwebsite-402c9"
let certificates = {}
let expires = 0

async function verifyGoogleUser(token) {
    if (typeof token !== "string") return null
    const header = jwt.decode(token, {complete:true})?.header
    if (header?.alg !== "RS256" || typeof header.kid !== "string") return null
    if (Date.now() >= expires) {
        const response = await fetch("https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com",
            {signal:AbortSignal.timeout(8000)})
        if (!response.ok) throw new Error("Firebase certificates unavailable")
        certificates = await response.json()
        const age = response.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1]
        expires = Date.now() + Number(age || 0)*1000
    }
    if (!Object.hasOwn(certificates,header.kid)) return null
    const claims = jwt.verify(token,certificates[header.kid],{
        algorithms:["RS256"], audience:project, issuer:"https://securetoken.google.com/"+project
    })
    const now = Date.now()/1000
    if (!claims.sub || !(claims.exp > now) || !(claims.iat <= now) || !(claims.auth_time <= now)
        || claims.firebase?.sign_in_provider !== "google.com" || claims.email_verified !== true
        || !claims.email) return null
    return claims
}

export const googleAuth=async (req,res)=>{
let stage = "VERIFY_PROVIDER"
try {
    const account = await verifyGoogleUser(req.body?.idToken)
    if (!account) return res.status(401).json({message:"Google verification failed"})
    const {email,name,picture} = account
    stage = "SESSION_SETUP"
    if (!process.env.JWT_SECRET?.trim()) throw new Error("Missing JWT_SECRET")
    stage = "ACCOUNT_STORE"
    const user = await User.findOneAndUpdate({email},
        {$setOnInsert:{email,name:name || email,avatar:picture}},
        {upsert:true,new:true,runValidators:true})
    stage = "SESSION_SETUP"
    const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"7d"})

    res.cookie("token",token,{
        httpOnly:true,
        secure:process.env.NODE_ENV === "production",
        sameSite:"lax",
        maxAge:7*24*60*60*1000
    })

    return res.status(200).json(user)
} catch (error) {
    
    if (stage === "VERIFY_PROVIDER" && error instanceof jwt.JsonWebTokenError)
        return res.status(401).json({message:"Google verification failed"})
    console.error("Google login failed",stage,error.name,error.code || error.cause?.code)
    return res.status(503).json({code:stage,message:"Sign-in temporarily unavailable"})
}
}


export const logOut=async (req,res)=>{
try {
     res.clearCookie("token",{
        httpOnly:true,
        secure:process.env.NODE_ENV === "production",
        sameSite:"lax"
    })

    return res.status(200).json({message :"log out successfully"})
} catch (error) {
    return res.status(500).json({message:`log out error ${error}`})
}
}
