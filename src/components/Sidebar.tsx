import  { Files , Search , FolderPlus} from "lucide-react"

function Sidebar() {
    return (
            <aside className="sidebar">
                <button className= "s_button">
                    <Files size = {24} />
                </button>
                <button className= "se_button">
                    <Search  size = {24} />
                </button>
                <button className= "fo_button">
                    <FolderPlus size = {24} />
                </button>
            </aside>
    )
}

export default Sidebar;