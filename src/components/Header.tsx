import {Play,  Settings} from "lucide-react"
interface HeaderProps {
    language: string
    setLanguage: (value: string) => void
    runpy: () => void
    disabled: boolean
    run_yes : boolean
    stopcode : () => void
    openSettings : () => void
}
function Header({disabled,language, setLanguage,runpy,run_yes,stopcode,openSettings}: HeaderProps) {
    return (
        <header className="header">
            <h1 className="logo" > OnlineIDE</h1>
            <div className="buttons">
            <select className="Languige" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value = "python">Python</option>
                <option value = "html">Html</option>
                <option value = "css">Css</option>
                <option value = "javascript">JavaScript</option>
            </select>
                <button disabled={disabled} className="run_button" onClick={run_yes ? stopcode : runpy}>
                    <Play size = {16} />
                    {run_yes ? "Stop": "Run" }
                </button>
                <button className="set_button" onClick={openSettings}>
                    <Settings  size = {16} />
                    Settings
                </button>
            </div>
        </header>
    )
}

export default Header;