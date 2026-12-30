
interface PreviewProps {
    html: string;
    width: number;
}
function Prevew({html,width}: PreviewProps) {
    return(
        <div className="preview" style={{width: width}} >
            <iframe srcDoc={html} sandbox="allow-scripts"/>
        </div>

    )
}

export default Prevew;