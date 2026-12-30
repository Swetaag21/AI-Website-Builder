import { createElement, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { ArrowRight, Boxes, BriefcaseBusiness, Camera, Coins, CreditCard, LayoutDashboard,
    LayoutTemplate, LogOut, Menu, PanelLeft, Plus, Settings, Store, X } from 'lucide-react'
import { ThemeToggle, useTheme } from '../components/Theme'
import WebsiteGrid from '../components/WebsiteGrid'
import Generate from './Generate'
import { serverUrl } from '../App'
import { setUserData } from '../redux/userSlice'
import './workspace.css'

const navigation = [
    ['Overview', '/', LayoutDashboard],
    ['My Websites', '/dashboard', Boxes],
    ['Templates', '/dashboard?view=templates', LayoutTemplate],
    ['Billing', '/pricing', CreditCard],
    ['Settings', '/dashboard?view=settings', Settings],
]

const templates = [
    [Camera, 'Portfolio', 'A photography portfolio with a full-width featured photograph, a grid of selected work, a short bio and a contact section.'],
    [Store, 'Restaurant', 'A restaurant website with a seasonal menu, opening hours, location and a prominent reservation link.'],
    [BriefcaseBusiness, 'Agency', 'A design agency site with a short introduction, project case studies, services and a project enquiry form.'],
    [LayoutTemplate, 'Landing page', 'A product landing page with a clear headline, a product preview, key benefits, pricing and frequently asked questions.'],
]

export default function Dashboard() {
    const { userData: user } = useSelector(state => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [params] = useSearchParams()
    const view = params.get('view')
    const current = pathname === '/dashboard'
        ? view === 'templates' ? 2 : view === 'settings' ? 4 : 1
        : 0
    const [collapsed, setCollapsed] = useState(false)
    const drawer = useRef(null)
    const input = useRef(null)
    const [generating, setGenerating] = useState(false)
    const [prompt, setPrompt] = useState('')
    const [logoutError, setLogoutError] = useState(false)
    const {night} = useTheme()
    const name = user.name?.trim() || user.email || "Account"
    const creating = pathname === '/generate'

    useEffect(() => {
        drawer.current?.close()
        if (creating) input.current?.focus()
    }, [creating, pathname, view])

    async function logout() {
        try {
            await axios.get(serverUrl + '/api/auth/logout', { withCredentials: true })
            dispatch(setUserData(null))
            navigate('/')
        } catch {
            setLogoutError(true)
        }
    }

    function chooseTemplate(text) {
        if (prompt.trim() && prompt !== text && !window.confirm('Replace your current description with this template?')) return
        setPrompt(text)
        if (current !== 0) navigate('/generate')
        else input.current?.focus()
    }

    function sidebar(compact) {
        return <>
            <Link to="/" className="wordmark" aria-label="GenWeb.ai home">
                <img src="/mark.svg" width="31" height="31" alt="" />
                {!compact && 'GenWeb.ai'}
            </Link>
            <nav aria-label="Workspace">
                {navigation.map(([label, to, Icon], i) =>
                    <Link key={label} to={to} title={label} aria-label={label}
                        onClick={() => drawer.current.close()}
                        aria-current={current === i ? 'page' : undefined}>
                        {createElement(Icon, {size: 18})}{!compact && label}
                    </Link>)}
            </nav>
            <div className="account">
                <Link to="/dashboard?view=settings" onClick={() => drawer.current.close()} aria-label="Account settings" title={name}>
                    {user.avatar ? <img alt="" referrerPolicy="no-referrer" src={user.avatar}/> :
                        <span className="initial">{name[0].toUpperCase()}</span>}
                    {!compact && <span className="min-w-0"><strong className="block truncate">{name}</strong>
                        <span className="block truncate text-xs text-muted">{user.email}</span></span>}
                </Link>
                <button title="Sign out" aria-label="Sign out" onClick={logout}><LogOut size={17}/></button>
            </div>
            {logoutError && <p role="alert" className="text-red-700">Sign out failed. Try again.</p>}
        </>
    }

    return <div className={'workspace' + (collapsed ? ' compact' : '')}>
        <aside className="rail">{sidebar(collapsed)}</aside>
        <dialog ref={drawer} aria-label="Workspace navigation" onClick={e => {
            if (e.target === drawer.current) drawer.current.close()
        }}>
            <div className="rail">
                <button className="absolute top-4 right-3" aria-label="Close navigation" onClick={() => drawer.current.close()}><X size={20}/></button>
                {sidebar(false)}
            </div>
        </dialog>
        <div className="min-w-0 flex-1">
            <header className="workspace-bar">
                <button className="desktop-toggle" aria-expanded={!collapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(!collapsed)}><PanelLeft size={18}/></button>
                <button className="mobile-toggle" aria-label="Open navigation" onClick={() => drawer.current.showModal()}><Menu size={20}/></button>
                <span className="hidden sm:inline text-muted">Workspace</span>
                <span className="hidden sm:inline text-muted">/</span>
                <span className="truncate font-medium">{creating ? 'New website' : navigation[current][0]}</span>
                <Link className="balance" to="/pricing" aria-label={user.credits + ' credits, buy more'}>
                    <Coins size={16}/>{user.credits?.toLocaleString()} <span className="hidden sm:inline">credits</span><Plus size={14}/>
                </Link>
                <ThemeToggle/>
            </header>
            <main>
                {current === 0 && <>
                    <h1>{creating ? 'New website' : 'Welcome back, ' + name.split(/\s+/)[0]}</h1>
                    <p className="subtitle">What would you like to build today?</p>
                    <Generate prompt={prompt} setPrompt={setPrompt} input={input} loading={generating} setLoading={setGenerating}/>
                    <div className="starters">
                        <span>Start with</span>
                        {templates.map(([Icon, label, text]) =>
                            <button key={label} disabled={generating} onClick={() => chooseTemplate(text)}>{createElement(Icon, {size: 14})}{label}</button>)}
                    </div>
                </>}
                {current === 1 && <div className="section-row">
                    <h1>My Websites</h1>
                    <Link className="primary action" to="/generate"><Plus size={16}/>New website</Link>
                </div>}
                {current <= 1 && !creating && <WebsiteGrid recent={current === 0}/>}
                {current === 2 && <>
                    <h1>Templates</h1>
                    <p className="subtitle">Choose a starting description. You can edit it before generating your website.</p>
                    <div className="grid sm:grid-cols-2 gap-4">
                        {templates.map(([Icon, label, text]) => <button key={label} disabled={generating} className="template" onClick={() => chooseTemplate(text)}>
                            {createElement(Icon, {size: 21})}<strong>{label}</strong><span>{text}</span>
                            <span className="flex items-center gap-2 text-brand">Use template <ArrowRight size={15}/></span>
                        </button>)}
                    </div>
                </>}
                {current === 4 && <>
                    <h1>Settings</h1>
                    <div className="preferences">
                        <div><div className="min-w-0 break-words"><strong>{name}</strong><p>{user.email}</p></div><button className="action shrink-0" onClick={logout}>Sign out</button></div>
                        <div>Appearance · {night ? 'Night' : 'Day'}<ThemeToggle/></div>
                        <div><span className="capitalize">{user.plan} plan</span><Link className="action" to="/pricing">Buy credits</Link></div>
                    </div>
                    {logoutError && <p role="alert">Sign out failed. Try again.</p>}
                </>}
            </main>
        </div>
    </div>
}
