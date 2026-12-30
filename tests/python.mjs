// Run with Node 24+ after npm run build. Use the actual worker logic and local WASM.
import { Worker, isMainThread, parentPort } from "node:worker_threads"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire, stripTypeScriptTypes } from "node:module"
import { dirname } from "node:path"
import { pathToFileURL } from "node:url"

if (!isMainThread) {
    const require = createRequire(import.meta.url)
    const version = require("pyodide/package.json").version
    const dir = dirname(require.resolve("../dist/pyodide/" + version + "/pyodide.asm.mjs"))
    const source = readFileSync(new URL("../src/components/pythonWorker.ts", import.meta.url), "utf8")
        .replace('"pyodide"', JSON.stringify(pathToFileURL(require.resolve("pyodide/pyodide.mjs")).href))
        .replace("new URL(import.meta.env.BASE_URL + dir, self.location.href).href", JSON.stringify(dir + "/"))
        .replace("import.meta.env.PROD", "false")
    globalThis.self = {postMessage: msg => parentPort.postMessage(msg)}
    await import("data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(source)))
    parentPort.on("message", data => self.onmessage({ data }))
} else {
    const buffer = new SharedArrayBuffer(65544)
    const state = new Int32Array(buffer, 0, 2)
    let worker = new Worker(new URL(import.meta.url))
    function run(code, lines = [], stop = false) {
        return new Promise((resolve, reject) => {
            const start = performance.now()
            let output = ""
            const timeout = setTimeout(() => reject(Error("Timeout: " + output)), 12000)
            function receive({type, text}) {
                if (type === "output") output += text
                if (type === "failed") reject(Error(text))
                if (type === "input_request") {
                    assert.ok(output.includes("Name?"), output)
                    assert.equal(Atomics.load(state, 0), 1)
                    assert.ok(lines.length)
                    const bytes = new TextEncoder().encode(lines.shift())
                    new Uint8Array(buffer, 8).set(bytes)
                    Atomics.store(state, 1, bytes.length)
                    Atomics.store(state, 0, 2)
                    Atomics.notify(state, 0)
                }
                if (type === "done" || (stop && type === "output" && output.includes("started"))) {
                    clearTimeout(timeout)
                    worker.off("message", receive)
                    console.log(type, Math.round(performance.now() - start), "ms", output.slice(0,100))
                    resolve(output)
                }
            }
            worker.on("message", receive)
            worker.postMessage({code,buffer})
        })
    }
    try {
        assert.equal(await run('print("Привет 🌍")'), "Привет 🌍\n")
        assert.equal(await run('print(input("Name?"),repr(input()))', ["Հայերեն", ""]), "Name?Հայերեն ''\n")
        assert.match(await run('import sys; print("stderr",file=sys.stderr); 1/0'), /stderr[\s\S]*ZeroDivisionError/)
        assert.equal(await run('print("OK", end="")'), "OK")
        assert.match(await run('print("started")\nwhile True: pass', [], true), /started/)
        await worker.terminate()
        worker = new Worker(new URL(import.meta.url))
        assert.equal(await run('print("Restarted")'), "Restarted\n")
    } finally {
        await worker.terminate()
    }
}
