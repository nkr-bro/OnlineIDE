import MonacoEditor, {loader} from "@monaco-editor/react";
import dracula from "../themes/Dracula.json";
loader.config({paths: {vs: import.meta.env.BASE_URL + (import.meta.env.PROD
    ? import.meta.env.MONACO_DIR : "node_modules/monaco-editor/min/vs")}})

interface EditorProps {
    onPosition: (position: {lineNumber: number, column: number}) => void
    language: string;
    code: string;
    setCode: (code: string) => void;
    fileName: string;
    editorsettings : EditorSettings;
}
import type {EditorSettings} from "../App.tsx";
import nord from "../themes/Nord.json"
import monokai from "../themes/Monokai.json"
import github_light from "../themes/GitHub Light.json"
import github_dark from "../themes/GitHub Dark.json"
import solarizeDark from "../themes/Solarized-dark.json"
import nightOwl from "../themes/Night Owl.json"
import oceanicNext from "../themes/Oceanic Next.json"
import type {editor }from "monaco-editor"
function Editor({ onPosition,language,code,setCode,fileName,editorsettings }: EditorProps) {
    return (
        <div className="editor">
            <MonacoEditor
                path = {fileName}
                height="100%"
                language={language}
                theme = {editorsettings.theme}
                value={code}
                onChange={(e) => setCode(e ?? "")}
                onMount={instance => {
                    instance.onDidChangeCursorPosition(event => onPosition(event.position))
                    instance.onDidChangeModel(() => {
                        const position = instance.getPosition()
                        if (position) onPosition(position)
                    })
                }}
                beforeMount={(monaco) =>{
                    monaco.editor.defineTheme("dracula",dracula as editor.IStandaloneThemeData)
                    monaco.editor.defineTheme("nord",nord as editor.IStandaloneThemeData)
                    monaco.editor.defineTheme("solarize",solarizeDark as editor.IStandaloneThemeData)
                    monaco.editor.defineTheme("monokai",monokai as editor.IStandaloneThemeData)
                    monaco.editor.defineTheme("nightOwl",nightOwl as editor.IStandaloneThemeData)
                    monaco.editor.defineTheme("githublight",github_light as editor.IStandaloneThemeData)
                    monaco.editor.defineTheme("githubdark",github_dark as editor.IStandaloneThemeData)
                    monaco.editor.defineTheme("oceanicNext",oceanicNext as editor.IStandaloneThemeData)

                }}
                options={{
                    fontSize: editorsettings.fontSize,
                    fontFamily: editorsettings.ff,
                    detectIndentation: false,
                    tabSize: editorsettings.tabSize,
                    minimap: {
                        enabled: editorsettings.minimap,
                         },
                    wordWrap: editorsettings.ww ?"on" : "off",
                    lineNumbers: editorsettings.numberint ? "on" : "off"
            }}
            />
        </div>
    )
}

export default Editor;