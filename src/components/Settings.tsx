import {Settings,X} from "lucide-react";

interface Settingsp{
    close: () => void;
    editorsettings: EditorSettings;
    seteditorsettings: (value: EditorSettings) => void;

}
import type {EditorSettings} from "../App.tsx";

function Settings1({close,editorsettings,seteditorsettings}: Settingsp) {
    return(
        <div className="settings_o">
            <div className="modal">
                <div className="modal__header">
                    <Settings size = {20} />
                    Settings
                    <button className="c_b" onClick={close}>
                        <X size = {20} />
                    </button>
                </div>
                <div className = "setting_r">
                    <span>Theme</span>
                    <select value = {editorsettings.theme} onChange={(e) => seteditorsettings({
                        ...editorsettings,
                        theme: e.target.value,
                    })}>
                        <option value = "vs-dark"> Dark</option>
                        <option value = "vs">Light</option>
                        <option value = "hc-black">High Contrast</option>
                        <option value = "dracula">Dracula</option>
                        <option value = "nord">Nord</option>
                        <option value = "solarize">solarize</option>
                        <option value = "monokai">monokai</option>
                        <option value = "nightOwl">nightOwl</option>
                        <option value = "githublight">GithubLight</option>
                        <option value = "githubdark">GithubDark</option>
                        <option value = "oceanicNext">oceanicnext</option>
                    </select>
                </div>
                <div className="setting_r">
                    <span>Font size</span>
                    <select value = {editorsettings.fontSize} onChange={(e) => seteditorsettings({
                        ...editorsettings,
                        fontSize:Number(e.target.value),
                    })}>
                        <option value = "10" >10</option>
                        <option value = "12">12</option>
                        <option value = "14">14</option>
                        <option value = "16">16</option>
                        <option value = "18">18</option>
                        <option value = "20">20</option>
                        <option value = "22">22</option>
                        <option value = "24">24</option>
                    </select>
                </div>
                <div className="setting_r">
                    <span>Font Family</span>
                    <select value = {editorsettings.ff} onChange={(e) => {seteditorsettings({
                        ...editorsettings,
                        ff: e.target.value,
                    })}}>
                        <option value = "Menlo">Menlo</option>
                        <option value = "Monaco">Monaco</option>
                        <option value = "Courier New">Courier New</option>
                        <option value = "monospace">Default</option>
                    </select>
                </div>
                <div className="setting_r">
                    <span>Tab size</span>
                    <select value={editorsettings.tabSize} onChange={(e) => {seteditorsettings({
                        ...editorsettings,
                        tabSize:Number(e.target.value),
                    })}}>
                        <option value = "2">2</option>
                        <option value = "4">4</option>
                        <option value = "8">8</option>
                    </select>
                </div>
                <div className="setting_r">
                    <span>Mini Map</span>
                    <input type = "checkbox" checked={editorsettings.minimap} onChange={(e) => seteditorsettings({
                        ...editorsettings,
                        minimap: e.target.checked,
                    })}/>
                </div>
                <div className="setting_r">
                    <span>Word wrap</span>
                    <input type="checkbox" checked={editorsettings.ww} onChange={(e) => seteditorsettings({
                        ...editorsettings,
                        ww: e.target.checked,
                    })}/>
                </div>
                <div className="setting_r">
                    <span>Line numbers</span>
                    <input type = "checkbox" checked={editorsettings.numberint} onChange={(e) => seteditorsettings({
                        ...editorsettings,
                        numberint: e.target.checked,
                    })}/>
                </div>
            </div>
        </div>
    )
}

export default Settings1;