import { gzipSync } from "node:zlib"
import { join } from "node:path"
import { cpSync, readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const require = createRequire(import.meta.url)
const runtimeDir = `pyodide/${require('pyodide/package.json').version}/`
const monacoDir = `monaco/${require('monaco-editor/package.json').version}/vs`
const headers = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
}

export default defineConfig({
  optimizeDeps: { exclude: ['pyodide'] },
  server: { headers },
  preview: { headers },
  define: {
    'import.meta.env.MONACO_DIR': JSON.stringify(monacoDir),
    'import.meta.env.PYODIDE_DIR': JSON.stringify(runtimeDir),
  },
  devtools: { apply: 'serve' },
  plugins: [
    react(),
    {
      name: 'versioned-runtime-assets',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) throw new Error("Missing build directory")
        cpSync("node_modules/monaco-editor/min/vs", join(dir, monacoDir), { recursive: true })
        for (const file of ["LICENSE", "ThirdPartyNotices.txt"]) {
          cpSync(join("node_modules/monaco-editor", file), join(dir, monacoDir, "..", file))
        }
        // gzip_static serves these only to clients that negotiate gzip.
        for (const file of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
          if (!/\.(wasm|m?js|css|json)$/.test(file) || (file.startsWith("pyodide/") && !file.startsWith(runtimeDir))) continue
          const path = join(dir, file)
          const source = readFileSync(path)
          if (source.length > 1024) writeFileSync(path + ".gz", gzipSync(source, { level: 9 }))
        }
      },
      buildStart() {
        // Keep public/pyodide available to older workers during a rollout.
        for (const name of ['pyodide.asm.mjs', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip']) {
          this.emitFile({
            type: 'asset',
            fileName: runtimeDir + name,
            source: readFileSync(require.resolve('pyodide/' + name)),
          })
        }
      },
    },
  ],
})
