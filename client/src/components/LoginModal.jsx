import React from 'react'
import { AnimatePresence, motion } from "motion/react"
import { signInWithPopup } from 'firebase/auth'
import { auth, provider } from '../firebase'
import axios from "axios"
import { serverUrl } from '../App'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setUserData } from '../redux/userSlice'
function LoginModal({ open, onClose }) {
const dispatch=useDispatch()
    const navigate = useNavigate()
    const [busy,setBusy] = React.useState(false)
    const [message,setMessage] = React.useState("")
    const handleGoogleAuth=async ()=>{
        if (busy) return
        setBusy(true)
        setMessage("")
        try {
            const result=await signInWithPopup(auth,provider)
            const {data}=await axios.post(`${serverUrl}/api/auth/google`,{
                idToken:await result.user.getIdToken()
            },{withCredentials:true})
            const session = await axios.get(`${serverUrl}/api/user/me`, {withCredentials:true, timeout:15000})
            if (!data?._id || session.data?._id !== data._id) {
                setMessage("Couldn’t confirm your session. Refresh the page and try again.")
                return
            }
            dispatch(setUserData(session.data))
            onClose()
            navigate("/dashboard", {replace:true})
        } catch (error) {
            if (error.config?.url?.endsWith("/api/user/me")) {
                setMessage(error.response?.status === 400
                    ? "Your session cookie is missing. Allow cookies for this site and try again."
                    : "Couldn’t confirm your session. Refresh the page and try again.")
                return
            }
            const messages = {
                ACCOUNT_STORE: "We couldn’t load your account from the database. Please try again shortly.",
                SESSION_SETUP: "The server couldn’t create a session. Please contact the site owner.",
                VERIFY_PROVIDER: "The server couldn’t reach Google to verify your sign-in. Please try again.",
                "auth/unauthorized-domain": "Google sign-in isn’t enabled for " + location.hostname + ". Please contact the site owner.",
                "auth/popup-blocked": "Allow pop-ups for this site, then try again.",
                "auth/popup-closed-by-user": "Sign-in was cancelled. Try again when ready.",
                "auth/network-request-failed": "Check your connection and try again.",
                "auth/operation-not-allowed": "Google sign-in is disabled. Please contact the site owner."
            }
            setMessage(messages[error.response?.data?.code] || messages[error.code] || (error.response?.status === 401
                ? "Google account verification failed. Please sign in again."
                : "Couldn’t complete sign-in. Error " + (error.response?.status || error.code || "unknown")))
            console.warn("Google sign-in failed",error.code,error.response?.status)
        } finally {
            setBusy(false)
        }
    }
    return (
        <AnimatePresence>
            {open &&
                <motion.div
                    className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-xl px-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                >

                    <motion.div
                        initial={{ scale: 0.88, opacity: 0, y: 60 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 40 }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className="relative w-full max-w-md p-[1px] rounded-3xl bg-gradient-to-br from-purple-500/40 via-blue-500/30 to-transparent"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className='relative rounded-3xl bg-[#0b0b0b] border border-white/10 shadow-[0_30px_120px_rgba(0,0,0,0.8)] overflow-hidden' >
                            <motion.div
                                animate={{ opacity: [0.25, 0.4, 0.25] }}
                                transition={{ duration: 6, repeat: Infinity }}
                                className="absolute -top-32 -left-32 w-80 h-80 bg-purple-500/30 blur-[140px]"
                            />
                            <motion.div
                                animate={{ opacity: [0.2, 0.35, 0.2] }}
                                transition={{ duration: 6, repeat: Infinity, delay: 2 }}
                                className="absolute -bottom-32 -right-32 w-80 h-80 bg-blue-500/25 blur-[140px]"
                            />

                            <button
                                className='absolute top-5 right-5 z-20 text-zinc-400 hover:text-white transition text-lg'
                                onClick={onClose}
                            >
                                X
                            </button>


                            <div className='relative px-8 pt-14 pb-10 text-center'>
                                <h1 className='inline-block mb-6 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300'> AI-powered website builder </h1>
                                <h2 className='text-3xl font-semibold leading-tight mb-3 space-x-2'>
                                    <span >Welcome to</span>
                                    <span className='bg-linear-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent'>GenWeb.ai</span>
                                </h2>

                                <motion.button
                                    whileHover={{ scale: 1.04 }}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={handleGoogleAuth}
                                    disabled={busy}
                                    aria-busy={busy}
                                    className="group relative w-full h-13 rounded-xl bg-white text-black font-semibold shadow-xl overflow-hidden"
                                >

                                    <div className='relative flex items-center justify-center gap-3'>
                                        <img src="https://www.svgrepo.com/show/303108/google-icon-logo.svg" alt="" className='h-5 w-5' />
                                        {busy ? "Signing in…" : "Continue with Google"}
                                    </div>

                                </motion.button>
                                {message && <p role="alert" className="mt-4 text-sm text-rose-300">{message}</p>}

                                <div className='flex items-center gap-4 my-10'>
                                    <div className='h-px flex-1 bg-white/10' />
                                    <span className='text-xs text-zinc-500 tracking-wide'>Secure Login</span>
                                    <div className='h-px flex-1 bg-white/10' />
                                </div>

                                <p className='text-xs text-zinc-500 leading-relaxed'>
                                    By continuing, you agree to our{" "}
                                    <span className="underline cursor-pointer hover:text-zinc-300">
                                        Terms of Service
                                    </span>{" "}
                                    and{" "}
                                    <span className="underline cursor-pointer hover:text-zinc-300">
                                        Privacy Policy
                                    </span>.
                                </p>

                            </div>


                        </div>
                    </motion.div>

                </motion.div>}
        </AnimatePresence>
    )
}

export default LoginModal
