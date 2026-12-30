import { createContext, useContext, useState } from 'react'
import { Moon, Sun } from 'lucide-react'

const Theme = createContext(null)

export function ThemeProvider({ children }) {
    const [night, setNight] = useState(document.documentElement.dataset.theme === 'night')
    function toggle() {
        const theme = night ? 'day' : 'night'
        document.documentElement.dataset.theme = theme
        setNight(!night)
        try {
            localStorage.setItem('genweb-theme', theme)
        } catch {
            // The theme still works when browser storage is disabled.
        }
    }
    return <Theme.Provider value={{night, toggle}}>{children}</Theme.Provider>
}

export function useTheme() {
    return useContext(Theme)
}

export function ThemeToggle() {
    const {night, toggle} = useTheme()
    const label = night ? 'Switch to day mode' : 'Switch to night mode'
    const Icon = night ? Sun : Moon
    return (
        <button type="button" aria-label={label} title={label} onClick={toggle}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-brand hover:bg-stone-100">
            <Icon size={18} aria-hidden="true" />
        </button>
    )
}
