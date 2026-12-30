import {Terminal as Ticon, Trash2} from "lucide-react"
import {useEffect, useRef, useState} from "react"

interface TerminalProps {
    output: string
    onInput: (value: string) => boolean
    clear: () => void
    waiting: boolean
    width: number
}
export default function Terminal({output,onInput,width,waiting,clear}: TerminalProps) {
    const [value,setValue] = useState("")
    const log = useRef<HTMLDivElement>(null)
    const input = useRef<HTMLInputElement>(null)
    useEffect(() => {
        if (log.current) log.current.scrollTop = log.current.scrollHeight
    }, [output])
    useEffect(() => {
        if (waiting) input.current?.focus()
    }, [waiting])
    return (
        <div className="terminal" style={{width}}>
            <div className="terminal__header">
                <Ticon size={16}/>
                <span>Terminal</span>
                <button className="clear_button" aria-label="Clear terminal" onClick={clear}><Trash2 size={16}/></button>
            </div>
            <div className="terminal_output" ref={log}>{output}</div>
            <form className="input" onSubmit={event => {
                event.preventDefault()
                if (onInput(value)) setValue("")
            }}>
                <button disabled={!waiting}>Enter</button>
                <input ref={input} disabled={!waiting} placeholder="Input" value={value} onChange={event => setValue(event.target.value)}/>
            </form>
        </div>
    )
}
