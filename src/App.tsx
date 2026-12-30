import Header from "./components/Header"
import "./App.css"
import Sidebar from "./components/Sidebar"
import FileExplorer from "./components/FileExplorer"
import Editor from "./components/Editor"
import Terminal from "./components/Terminal"
import StatusBar from "./components/StatusBar.tsx";
import {useEffect, useRef, useState} from "react"
import {usePython} from "./usePython"
import Preview from "./components/Preview"
import Settings1 from "./components/Settings"
import {loader} from "@monaco-editor/react"

export interface ProjectFile {
    id: number;
    name: string;
    language: string;
    code: string;
}
export interface EditorSettings {
    theme : string;
    fontSize : number;
    ff: string;
    tabSize : number;
    minimap: boolean;
    ww: boolean;
    numberint: boolean;
}
const defaults: EditorSettings = {
    theme: "vs-dark", fontSize: 14, ff: "Menlo", tabSize: 4,
    minimap: true, ww: false, numberint: true,
}

function read(key: string) {
    try {
        return JSON.parse(localStorage.getItem(key) ?? "null")
    } catch {
        return null
    }
}

function loadSettings(): EditorSettings {
    const saved = read("editorSettings")
    if (!saved) return defaults
    const theme = saved.theme === "githudark" ? "githubdark" : saved.theme
    return {
        theme: ["vs-dark","vs","hc-black","dracula","nord","solarize","monokai","nightOwl","githublight","githubdark","oceanicNext"].includes(theme) ? theme : defaults.theme,
        fontSize: [10,12,14,16,18,20,22,24].includes(saved.fontSize) ? saved.fontSize : defaults.fontSize,
        tabSize: [2,4,8].includes(saved.tabSize) ? saved.tabSize : defaults.tabSize,
        ff: typeof saved.ff === "string" ? saved.ff : defaults.ff,
        minimap: typeof saved.minimap === "boolean" ? saved.minimap : defaults.minimap,
        ww: typeof saved.ww === "boolean" ? saved.ww : defaults.ww,
        numberint: typeof saved.numberint === "boolean" ? saved.numberint : defaults.numberint,
    }
}

function validFiles(files: unknown): files is ProjectFile[] {
    return Array.isArray(files) && files.every(f => Number.isSafeInteger(f?.id) &&
        typeof f.name === "string" && typeof f.code === "string" && typeof f.language === "string")
}

function loadFiles(): ProjectFile[] {
    const files = read("67")
    if (validFiles(files)) return files
    return [
        {id: 1, name: "main.py", language: "python", code: ""},
        {id: 2, name: "index.html", language: "html", code: ""},
    ]
}

function escapeSource(file: ProjectFile) {
    return file.code.replace(/<\/(script|style)/gi, "<\\/$1")
}

function App() {
    const python = usePython()
    const [files, setFiles] = useState(loadFiles)
    const [activeFileId, setActiveFileId] = useState(() => {
        const id = read("activeFileId")
        return files.some(file => file.id === id) ? id : files[0]?.id ?? 0
    })
    const activeFile = files.find(file => file.id === activeFileId)
    const [editorSettings, setEditorSettings] = useState(loadSettings)
    const [settings, setSettings] = useState(false)
    const [width, setWidth] = useState(220)
    const [terminalwidth, setTerminalwidth] = useState(400)
    const [resizing, setResizing] = useState(false)
    const [preview, setPreview] = useState({ html: "", run: 0 })
    const [position, setPosition] = useState({lineNumber: 1, column: 1})
    const previous = useRef({files, editorSettings, activeFileId})
    const warned = useRef(false)

    useEffect(() => {
        const last = previous.current
        try {
            if (last.files !== files) {
                const saved = localStorage.getItem("67")
                if (saved !== null && !validFiles(read("67"))) {
                    localStorage.setItem("67.backup." + Date.now(), saved)
                }
                localStorage.setItem("67", JSON.stringify(files))
            }
            if (last.activeFileId !== activeFileId) localStorage.setItem("activeFileId", JSON.stringify(activeFileId))
            if (last.editorSettings !== editorSettings) localStorage.setItem("editorSettings", JSON.stringify(editorSettings))
            previous.current = {files, editorSettings, activeFileId}
        } catch {
            if (!warned.current) alert("Local storage unavailable or full. Copy your changes before reloading.")
            warned.current = true
        }
    }, [files, activeFileId, editorSettings])

    function divider(left: boolean) {
        return <div className="resize"
            onPointerDown={event => {
                if (event.button !== 0) return
                event.currentTarget.setPointerCapture(event.pointerId)
                setResizing(true)
            }}
            onPointerMove={event => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
                if (left) setWidth(Math.max(150, Math.min(event.clientX - 48, window.innerWidth * 0.3)))
                else setTerminalwidth(Math.max(180, Math.min(window.innerWidth - event.clientX, window.innerWidth * 0.55)))
            }}
            onLostPointerCapture={() => setResizing(false)}
        />
    }

    function runHtml() {
        const page = activeFile?.language === "html"
            ? activeFile
            : files.find(file => file.name === "index.html") ?? files.find(file => file.language === "html");
        const doc = document.implementation.createHTMLDocument("")
        doc.documentElement.innerHTML = page?.code ?? ""
        // Resolve local references in the detached document, preserving script order.
        const linked = new Set<string>()
        for (const tag of doc.querySelectorAll('link[rel="stylesheet"][href],script[src]')) {
            const isScript = tag.localName === "script"
            const path = tag.getAttribute(isScript ? "src" : "href")?.replace(/^\.?\//, "")
            const file = files.find(f => f.name === path && f.language === (isScript ? "javascript" : "css"))
            if (!file) continue
            linked.add(file.name)
            const inline = doc.createElement(isScript ? "script" : "style")
            if (tag.hasAttribute("type")) inline.setAttribute("type", tag.getAttribute("type")!)
            inline.textContent = escapeSource(file)
            tag.replaceWith(inline)
        }
        for (const file of files) {
            if (linked.has(file.name)) continue
            if (file.language === "css") {
                const style = doc.createElement("style")
                style.textContent = escapeSource(file)
                doc.head.append(style)
            }
            if (file.language === "javascript") {
                const script = doc.createElement("script")
                script.textContent = escapeSource(file)
                doc.body.append(script)
            }
        }
        const html = "<!doctype html>" + doc.documentElement.outerHTML
        setPreview(prev => ({html, run: prev.run + 1}))
    }

    function runcode() {
        if (activeFile?.language === "python") python.run(activeFile.code)
        else if (activeFile) runHtml()
    }

    function selectLanguage(language: string) {
        const file = files.find(f => f.language === language)
        if (file) setActiveFileId(file.id)
        else add_file(language)
    }

    function add_file(languageHint?: string) {
        const extensions = {py: "python", html: "html", css: "css", js: "javascript"}
        const suffix = Object.keys(extensions).find(key => extensions[key as keyof typeof extensions] === languageHint)
        const name = prompt("Enter file name", suffix ? "main." + suffix : "")?.trim()
        if (!name) return
        if (files.some(file => file.name === name)) {
            alert("A file with this name already exists.")
            return
        }
        const match = /^([^/\\?#]+)\.(py|html|css|js)$/i.exec(name)
        if (!match) {
            alert("Use a file name ending in .py, .html, .js or .css")
            return
        }
        const language = extensions[match[2].toLowerCase() as keyof typeof extensions]
        const id = files.reduce((max, file) => Math.max(max, file.id), 0) + 1
        setFiles([...files, {id, name, language, code: ""}])
        setActiveFileId(id)
    }

    function deleteFile(id: number) {
        const deleted = files.find(file => file.id === id)
        if (!deleted || (deleted.code && !confirm("Delete " + deleted.name + "?"))) return
        const remaining = files.filter(file => file.id !== id)
        setFiles(remaining)
        if (id === activeFileId) {
            if (deleted.language === "python") python.stop()
            setActiveFileId(remaining[0]?.id ?? 0)
        }
        const monaco = loader.__getMonacoInstance()
        if (monaco) {
            const model = monaco.editor.getModel(monaco.Uri.parse(deleted.name))
            window.setTimeout(() => model?.dispose(), 0)
        }
    }

    function update(code: string) {
        setFiles(prev => prev.map(file => file.id === activeFileId ? {...file, code} : file))
    }

  return (
      <div>
        <Header language = {activeFile?.language ?? "python"} setLanguage={selectLanguage} runpy={runcode} run_yes={python.phase !== "idle"} stopcode={python.stop} openSettings={() => setSettings(true)} disabled={!activeFile && python.phase === "idle"}/>
          <div className={resizing ? "work resizing" : "work"}>
              <Sidebar />
              <FileExplorer files = {files} activeFileId={activeFileId} setActiveFileId={setActiveFileId} addFile={() => add_file()} deleteFile={deleteFile} width={width} />
              {divider(true)}
              {activeFile?(
                  <Editor onPosition={setPosition} language={activeFile.language} code={activeFile.code} setCode={update} fileName={activeFile.name} editorsettings={editorSettings}/>
              ): (
                  <div className="noeditor">
                      No files found.
                      Only supports .py, .css, .html, and .js files.
                  </div>
              )}
              {activeFile && (
                  <>
                    {divider(false)}
                    {activeFile.language === "python" ? (
                        <Terminal output={python.phase === "loading" ? "Loading Python…" : python.output}
                            waiting={python.phase === "input"} clear={python.clear} onInput={python.sendInput} width={terminalwidth}/>
                    ) : (
                        <Preview key={preview.run} html={preview.html} width={terminalwidth}/>
                    )}
                    </>
              )}
          </div>
          <StatusBar language={activeFile?.language ?? ""} position={position} phase={python.phase} />
          {settings && <Settings1 close={() => setSettings(false)} editorsettings={editorSettings} seteditorsettings = {setEditorSettings} />}
      </div>
  )
}

export default App