import "./LoadingOverlay.css";

function LoadingOverlay({ visible }) {
    return (
        <div className={`loading-overlay ${visible ? "loading-overlay--visible" : ""}`}>
            <div className="loading-fit">
                <div className="loading-letter">
                    <span className="loading-dot"></span>
                    <span className="loading-char">F</span>
                </div>
                <div className="loading-letter">
                    <span className="loading-dot"></span>
                    <span className="loading-char">I</span>
                </div>
                <div className="loading-letter">
                    <span className="loading-dot"></span>
                    <span className="loading-char">T</span>
                </div>
            </div>
        </div>
    );
}

export default LoadingOverlay;