import {CircleCheck} from "lucide-react"

function StatusBar({language, position, phase}: {language: string, position: {lineNumber: number, column: number}, phase: string}) {
    return (
    <div className= "status-bar">
        <div className= "status_l">
            <CircleCheck  size = {16}/>
            <span>{phase === "idle" ? "Ready" : phase === "input" ? "Waiting for input" : phase}</span>
        </div>
        <div className= "status_r">
            <span>Ln{position.lineNumber},Col{position.column}</span>
            <span>UTF-8</span>
            <span>{language}</span>
        </div>
    </div>
    )
}
export default StatusBar;