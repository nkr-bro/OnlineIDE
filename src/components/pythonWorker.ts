import { loadPyodide, type PyodideInterface } from "pyodide"

let python: PyodideInterface | undefined

self.onmessage = async ({ data }: MessageEvent<{code: string, buffer: SharedArrayBuffer}>) => {
    const state = new Int32Array(data.buffer, 0, 2)
    const input = new Uint8Array(data.buffer, 8)
    if (!python) {
        try {
            const dir = import.meta.env.PROD ? import.meta.env.PYODIDE_DIR : "pyodide/"
            python = await loadPyodide({ indexURL: new URL(import.meta.env.BASE_URL + dir, self.location.href).href })
        } catch (error) {
            self.postMessage({ type: "failed", text: String(error) })
            return
        }
    }
    self.postMessage({ type: "ready" })
    let pending = ""
    let total = 0
    let lastFlush = -Infinity
    function flush() {
        if (pending) self.postMessage({ type: "output", text: pending })
        pending = ""
        lastFlush = performance.now()
    }
    function stream() {
        const decoder = new TextDecoder()
        return {
            write(bytes: Uint8Array) {
                total += bytes.length
                if (total <= 1_000_000) {
                    pending += decoder.decode(bytes, { stream: true })
                    if (pending.length >= 8192 || performance.now() - lastFlush >= 32) flush()
                } else if (total - bytes.length <= 1_000_000) {
                    pending += "\n[Output truncated at 1 MB]\n"
                    flush()
                }
                return bytes.byteLength
            },
            finish() { pending += decoder.decode() },
        }
    }
    const stdout = stream()
    const stderr = stream()
    try {
        python.setStdout(stdout)
        python.setStderr(stderr)
        python.setStdin({
            stdin() {
                flush()
                Atomics.store(state, 0, 1)
                self.postMessage({ type: "input_request" })
                while (Atomics.load(state, 0) === 1) Atomics.wait(state, 0, 1)
                const line = new TextDecoder().decode(input.slice(0, Atomics.load(state, 1)))
                Atomics.store(state, 0, 0)
                return line + "\n"
            },
        })
        try {
            const result = await python.runPythonAsync(data.code)
            if (result instanceof python.ffi.PyProxy) result.destroy()
        } finally {
            python.runPython("__import__('sys').stdout.flush(); __import__('sys').stderr.flush()")
        }
    } catch (error) {
        pending += String(error) + "\n"
    } finally {
        stdout.finish()
        stderr.finish()
        flush()
        self.postMessage({ type: "done" })
    }
}
