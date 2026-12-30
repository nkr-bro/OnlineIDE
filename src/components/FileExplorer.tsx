import { FilePlus , FolderPlus,FolderOpen,FileCode, ChevronDown } from "lucide-react";
import type {ProjectFile} from "../App";
import {Trash2} from "lucide-react";
interface FileExplorerProps {
    files: ProjectFile[];
    activeFileId: number;
    setActiveFileId: (id: number) => void;
    addFile: () => void;
    deleteFile: (id : number) => void;
    width : number;
}
function FileExplorer ({files,activeFileId , setActiveFileId,addFile,deleteFile,width} : FileExplorerProps ) {
    return (
        <div className= "file_control" style={{width:width}}>
            <div className="ex_h">
                <span>Explorer</span>
                <button className= "ex_button" onClick={addFile}>
                    <FilePlus size={16}/>
                </button>
                <button className= "ex_button1">
                    <FolderPlus size={16}/>
                </button>
            </div>
            <div className="project_folder">
                <ChevronDown size={16}/>
                <FolderOpen size={18}/>
                <span>Project</span>
            </div>
            {files.length === 0 &&(
                <div className = "nofile">No file</div>
            )}
            {files.map((file) => (            <div className={file.id === activeFileId ? "file-add active" : "file-add"} key={file.id} onClick={()=>setActiveFileId(file.id)}>
                <FileCode size = {16} />
                <span>{file.name}</span>
                <button className= "delete_b"  onClick= {(e) => {deleteFile(file.id); e.stopPropagation()} }>
                    <Trash2 size = {16}/>
                </button>
            </div>))}
        </div>
    )
}

export default FileExplorer;