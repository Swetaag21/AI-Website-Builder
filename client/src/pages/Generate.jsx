import { useState } from 'react'
import { ArrowUp, LoaderCircle, Coins } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { updateCredits } from '../redux/userSlice'

export default function Generate({prompt, setPrompt, input, loading, setLoading}) {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const user = useSelector(state => state.user.userData)
    const [error, setError] = useState('')

    async function generate(event) {
        event.preventDefault()
        const form = event.currentTarget
        if (loading || !prompt.trim()) return
        setError('')
        setLoading(true)
        try {
            const {data} = await axios.post(serverUrl + '/api/website/generate', {prompt}, {withCredentials:true})
            dispatch(updateCredits({userId:user._id, credits:data.remainingCredits}))
            if (form.isConnected) navigate('/editor/' + data.websiteId)
        } catch (err) {
            setError(err.response?.data?.message || 'Could not generate your website. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return <form className="composer" onSubmit={generate} aria-busy={loading}>
        <textarea ref={input} aria-label="Describe your website" value={prompt} disabled={loading}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe your website, its audience, and the features you need…"/>
        <div className="section-row">
            <span className="flex items-center gap-2 text-xs text-muted"><Coins size={15}/>50 credits</span>
            <button className="action primary" disabled={loading || !prompt.trim()}>
                {loading ? <>Generating… <LoaderCircle className="motion-safe:animate-spin" size={16}/></> :
                    <>Generate website <ArrowUp size={17}/></>}
            </button>
        </div>
        {loading && <p role="status">Building your website. Keep this page open for the next few minutes.</p>}
        {error && <p role="alert" className="text-red-700">{error}</p>}
    </form>
}
