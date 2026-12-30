import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Plus } from 'lucide-react'
import LoginModal from '../components/LoginModal'
import { ThemeToggle } from '../components/Theme'

function Home() {
    const [openLogin, setOpenLogin] = useState(false)
    const navigate = useNavigate()
    return (
        <div className="min-h-screen bg-paper text-ink">
            <header className="border-b border-line bg-surface">
                <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center gap-4 text-sm">
                    <strong className="mr-auto flex items-center gap-2 text-lg"><img src="/mark.svg" width="30" alt=""/>GenWeb.ai</strong>
                    <ThemeToggle/>
                    <button className="hidden sm:block" onClick={() => navigate('/pricing')}>Pricing</button>
                    <button className="px-4 py-2 rounded-lg border border-line" onClick={() => setOpenLogin(true)}>Sign in</button>
                </div>
            </header>
            <main className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 md:pt-12">
                <section className="coast">
                    <div className="relative z-10 max-w-lg">
                        <h1 className="display">
                            Build your website
                        </h1>
                        <p className="mt-4 max-w-sm text-base leading-7 text-muted">
                            Describe your idea, edit the first draft, and publish your site in one place.
                        </p>
                        <div className="mt-7 flex flex-wrap gap-5 items-center text-sm font-semibold">
                            <button className="primary flex items-center gap-2 px-5 py-3 rounded-lg"
                                onClick={() => setOpenLogin(true)}>
                                <Plus size={17}/> Create a website
                            </button>
                            <button className="flex items-center gap-2 hover:underline" onClick={() => navigate('/pricing')}>
                                View pricing <ArrowRight size={16}/>
                            </button>
                        </div>
                    </div>
                </section>
                <ol className="grid md:grid-cols-3 gap-8 my-14">
                    {[
                        ['Describe your site', 'Tell us who it’s for and what you want visitors to do.'],
                        ['Review your draft', 'Preview the layout and request changes or edit the code.'],
                        ['Publish and share', 'Deploy your website and share the link.']
                    ].map(([title, body], i) => <li key={title} className="border-t border-line pt-5">
                        <span className="text-sm font-semibold text-brand">0{i+1}</span>
                        <h2 className="my-2 text-xl font-semibold">{title}</h2>
                        <p className="text-muted">{body}</p>
                    </li>)}
                </ol>
            </main>
            <footer className='border-t border-line py-10 text-center text-sm text-muted'>
                &copy; {new Date().getFullYear()} GenWeb.ai
            </footer>

            {openLogin && <LoginModal open={openLogin} onClose={() => setOpenLogin(false)} />}

        </div>
    )
}

export default Home
