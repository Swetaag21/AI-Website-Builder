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
                    className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 px-4"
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
                        className="relative w-full max-w-md p-[1px] rounded-xl bg-surface"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className='relative rounded-xl bg-surface border border-line shadow-xl overflow-hidden' >
                            <button aria-label="Close"
                                className='absolute top-5 right-5 z-20 text-muted hover:text-brand transition text-lg'
                                onClick={onClose}
                            >
                                X
                            </button>


                            <div className='relative px-8 pt-14 pb-10 text-center'>
                                <img src="/mark.svg" width="42" alt="" className="mx-auto mb-5"/>
                                <h2 className='text-3xl font-semibold leading-tight mb-3 space-x-2 mb-7'>
                                    <span >Welcome to</span>
                                    <span className='text-brand'>GenWeb.ai</span>
                                </h2>

                                <motion.button

                                    whileTap={{ scale: 0.96 }}
                                    onClick={handleGoogleAuth}
                                    disabled={busy}
                                    aria-busy={busy}
                                    className="group relative w-full h-13 rounded-xl bg-surface border border-line font-semibold hover:bg-paper overflow-hidden"
                                >

                                    <div className='relative flex items-center justify-center gap-3'>
                                        <img src="https://www.svgrepo.com/show/303108/google-icon-logo.svg" alt="" className='h-5 w-5' />
                                        {busy ? "Signing in…" : "Continue with Google"}
                                    </div>

                                </motion.button>
                                {message && <p role="alert" className="mt-4 text-sm text-rose-700">{message}</p>}

                                <div className='flex items-center gap-4 my-10'>
                                    <div className='h-px flex-1 bg-stone-200' />
                                    <span className='text-xs text-muted tracking-wide'>Secure Login</span>
                                    <div className='h-px flex-1 bg-stone-200' />
                                </div>

                                <p className='text-xs text-muted leading-relaxed'>
                                    By continuing, you agree to our{" "}
                                    <span className="underline cursor-pointer hover:text-ink">
                                        Terms of Service
                                    </span>{" "}
                                    and{" "}
                                    <span className="underline cursor-pointer hover:text-ink">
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
