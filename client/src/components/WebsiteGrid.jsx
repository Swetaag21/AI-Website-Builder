import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Copy, ExternalLink, Globe, Pencil, Upload } from 'lucide-react'
import axios from 'axios'
import { serverUrl } from '../App'

const previewStyles = '<style>html,body{overflow:hidden!important}*{scrollbar-width:none!important}::-webkit-scrollbar{display:none!important}</style>'

function WebsiteCard({site, onPublished}) {
    const [busy, setBusy] = useState(false)
    const [copied, setCopied] = useState(false)
    const [error, setError] = useState('')
    const edit = '/editor/' + site._id
    const date = new Date(site.updatedAt || site.createdAt)

    useEffect(() => {
        if (!copied) return
        const timer = setTimeout(() => setCopied(false), 2000)
        return () => clearTimeout(timer)
    }, [copied])

    async function publish() {
        setBusy(true)
        setError('')
        try {
            const {data} = await axios.get(serverUrl + '/api/website/deploy/' + site._id, {withCredentials:true})
            onPublished(site._id, data.url)
            window.open(data.url, '_blank', 'noopener,noreferrer')
        } catch {
            setError('Publishing failed. Please try again.')
        } finally {
            setBusy(false)
        }
    }

    async function copy() {
        try {
            await navigator.clipboard.writeText(site.deployUrl)
            setCopied(true)
            setError('')
        } catch {
            setError('Open the live site to copy its address.')
        }
    }

    return <article className="site-card">
        <Link to={edit} className="thumbnail" aria-label={'Edit ' + site.title}>
            {site.latestCode ? <iframe title={site.title + ' preview'} tabIndex={-1} loading="lazy"
                sandbox="allow-scripts" scrolling="no" aria-hidden="true"
                srcDoc={site.latestCode + previewStyles}/> : <Globe size={28}/>}
        </Link>
        <div className="card-info">
            <div className="section-row">
                <h3 className="truncate" title={site.title}><Link to={edit}>{site.title}</Link></h3>
                <span className={site.deployed ? 'state live' : 'state'}>{site.deployed ? 'Published' : 'Draft'}</span>
            </div>
            <time dateTime={site.updatedAt || site.createdAt}>Edited {date.toLocaleDateString(undefined, {dateStyle:'medium'})}</time>
            <div className="card-links">
                <Link to={edit}><Pencil size={14}/>Edit</Link>
                {!site.deployed ? <button disabled={busy} onClick={publish}><Upload size={14}/>{busy ? 'Publishing…' : 'Publish'}</button> :
                    site.deployUrl && <>
                        <a href={site.deployUrl} target="_blank" rel="noreferrer"><ExternalLink size={14}/>Visit</a>
                        <button onClick={copy} aria-live="polite">{copied ? <><Check size={14}/>Copied</> : <><Copy size={14}/>Copy link</>}</button>
                    </>}
            </div>
            {error && <p className="text-red-700" role="alert">{error}</p>}
        </div>
    </article>
}

export default function WebsiteGrid({recent}) {
    const [sites, setSites] = useState(null)
    const [error, setError] = useState(false)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        const controller = new AbortController()
        axios.get(serverUrl + '/api/website/get-all', {withCredentials:true, signal:controller.signal})
            .then(({data}) => setSites([...data].sort((a,b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))))
            .catch(() => { if (!controller.signal.aborted) setError(true) })
        return () => controller.abort()
    }, [attempt])

    function published(id, url) {
        setSites(prev => prev.map(site => site._id === id ? {...site, deployed:true, deployUrl:url} : site))
    }

    return <section className="projects">
        {recent && <div className="section-row">
            <h2>Recent websites</h2>
            <Link to="/dashboard" className="flex items-center gap-2 text-brand">View all <ArrowRight size={15}/></Link>
        </div>}
        {error ? <div className="empty" role="alert">Couldn’t load your websites.
            <button className="action" onClick={() => { setError(false); setAttempt(attempt + 1) }}>Retry</button></div>
            : !sites ? <div className="site-grid" role="status" aria-label="Loading websites">
                {[1,2,3].map(i => <div key={i} className="skeleton motion-safe:animate-pulse"/>)}
            </div> : sites.length === 0 ? <div className="empty">
                <Globe size={24}/><h3>No websites yet</h3>
                {recent ? <Link to="/dashboard?view=templates" className="action">Browse templates</Link> :
                    <Link to="/generate" className="action">Create your first website</Link>}
            </div> : <div className="site-grid">
                {(recent ? sites.slice(0,3) : sites).map(site =>
                    <WebsiteCard key={site._id} site={site} onPublished={published}/>)}
            </div>}
    </section>
}
