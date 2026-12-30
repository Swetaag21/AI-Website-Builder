import axios from 'axios'
import { useEffect, useState } from 'react'
import { serverUrl } from '../App'
import { useDispatch } from 'react-redux'
import { setUserData } from '../redux/userSlice'

function useGetCurrentUser() {
    const dispatch = useDispatch()
    const [pending, setPending] = useState(true)
    const [notice, setNotice] = useState('')
    useEffect(() => {
        let active = true
        async function load() {
            const url = new URL(window.location.href)
            const sessionId = url.searchParams.get('checkout_session')
            const config = { withCredentials: true }
            let confirmed = false
            if (sessionId) {
                try {
                    await axios.post(serverUrl + '/api/billing/confirm', { sessionId }, config)
                    confirmed = true
                } catch {
                    if (active) setNotice('Payment confirmation pending. Refresh to retry. Please avoid paying again.')
                }
            }
            if (!active) return
            try {
                const result = await axios.get(serverUrl + '/api/user/me', config)
                if (!active) return
                dispatch(setUserData(result.data))
                if (confirmed) {
                    url.searchParams.delete('checkout_session')
                    window.history.replaceState(window.history.state, '', url)
                    setNotice('Payment confirmed. Credits updated.')
                }
            } catch {
                if (active && sessionId) setNotice('Sign in and refresh to check your credits. Please avoid paying again.')
            }
        }
        load().finally(() => { if (active) setPending(false) })
        return () => { active = false }
    }, [dispatch])
    return {notice, pending}
}

export default useGetCurrentUser
