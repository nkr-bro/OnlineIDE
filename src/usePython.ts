import { useEffect, useRef, useState } from "react"

export function usePython() {
    const worker = useRef<Worker | null>(null)
    const buffer = useRef<SharedArrayBuffer | null>(null)
    const timer = useRef<number | undefined>(undefined)
    const [phase, setPhase] = useState<"idle" | "loading" | "running" | "input">("idle")
    const [output, setOutput] = useState("")

    useEffect(() => () => {
        window.clearTimeout(timer.current)
        worker.current?.terminate()
        worker.current = null
    }, [])

    function stop() {
        window.clearTimeout(timer.current)
        worker.current?.terminate()
        worker.current = null
        buffer.current = null
        setPhase("idle")
    }

    function sendInput(value: string) {
        if (!buffer.current || phase !== "input") return false
        const state = new Int32Array(buffer.current, 0, 2)
        const bytes = new TextEncoder().encode(value)
        const input = new Uint8Array(buffer.current, 8)
        if (bytes.length > input.length) {
            setOutput(prev => prev + "\nInput exceeds 65536 UTF-8 bytes. Shorten it and retry.\n")
            return false
        }
        if (Atomics.load(state, 0) !== 1) return false
        input.set(bytes)
        Atomics.store(state, 1, bytes.length)
        setOutput(prev => prev + value + "\n")
        setPhase("running")
        Atomics.store(state, 0, 2)
        Atomics.notify(state, 0)
        return true
    }

    function run(code: string) {
        if (phase !== "idle") return
        if (!window.crossOriginIsolated || typeof SharedArrayBuffer === "undefined" ||
            typeof Atomics === "undefined" || typeof Atomics.wait !== "function") {
            setOutput("Python requires cross-origin isolation. Check HTTPS, COOP and COEP, then reload.")
            return
        }
        function fail(reason: string) {
            stop()
            setOutput(prev => prev + "\n" + reason + " Press Run to retry.")
        }
        setOutput("")
        try {
            if (!worker.current) {
                setPhase("loading")
                buffer.current = new SharedArrayBuffer(65536 + 8)
                const instance = new Worker(new URL("./components/pythonWorker.ts", import.meta.url), { type: "module" })
                worker.current = instance
                timer.current = window.setTimeout(() => {
                    if (worker.current === instance) fail("Python initialization timed out after 90 seconds.")
                }, 90000)
                instance.onerror = event => {
                    if (worker.current === instance) fail(event.message || "Python worker failed.")
                }
                instance.onmessageerror = () => {
                    if (worker.current === instance) fail("Cannot read Python worker response.")
                }
                instance.onmessage = ({data}) => {
                    if (worker.current !== instance) return
                    switch (data.type) {
                        case "failed": fail("Python initialization failed: " + data.text); break
                        case "ready": window.clearTimeout(timer.current); setPhase("running"); break
                        case "input_request": setPhase("input"); break
                        case "output": setOutput(prev => prev + data.text); break
                        case "done": window.clearTimeout(timer.current); setPhase("idle"); break
                    }
                }
            } else setPhase("running")
            worker.current.postMessage({ code, buffer: buffer.current })
        } catch (error) {
            fail(String(error))
        }
    }
    return { run, stop, phase, output, sendInput, clear: () => setOutput("") }
}
