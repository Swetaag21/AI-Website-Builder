import mongoose from "mongoose"

const connectDb=async ()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log("db connected")
    } catch (error) {
        console.error("db error", process.env.MONGODB_URL ? error.name : "MONGODB_URL missing", error.code)
        // Mongoose retries dropped connections, but an initial failure needs a retry.
        setTimeout(connectDb, 30000).unref()
    }
}

export default connectDb
