import "./Header.css"; // importamos o CSS do componente

function Header() {
    return (
        <header className="header">
           <div className="logo">
             <h1>Nicolas Fitzner</h1>
             <span>Visual Development / Concept Artist</span>
             
           </div>
           <nav>
            <a href="#">Prints</a>
           </nav>
        </header>
    );
}

export default Header;