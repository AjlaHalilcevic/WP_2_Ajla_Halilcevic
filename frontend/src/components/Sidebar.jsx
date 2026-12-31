function Sidebar() {
    return (
        <aside className="sidebar">
            <div className="logo">
                <h2>LaminaDent</h2>
                <p>Stomatološka ordinacija</p>
            </div>

            <nav className="navigation">
                <a href="#pocetna">Početna</a>
                <a href="#pacijenti">Pacijenti</a>
            </nav>

        </aside>
    )
}

export default Sidebar