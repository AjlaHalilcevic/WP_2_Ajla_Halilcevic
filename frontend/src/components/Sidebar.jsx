function Sidebar({ stranica, onPromjena}) {
    return (
        <aside className="sidebar">
            <div className="logo">
                <h2>LaminaDent</h2>
                <p>Stomatološka ordinacija</p>
            </div>

            <nav className="navigation">

                <button
                    type="button"
                    className={
                        stranica === 'pocetna'
                            ? 'nav-button active'
                            : 'nav-button'
                    }
                    onClick={() => onPromjena('pocetna')}
                >
                    Početna
                </button>

                <button
                    type="button"
                    className={
                        stranica === 'pacijenti'
                            ? 'nav-button active'
                            : 'nav-button'
                    }
                    onClick={() => onPromjena('pacijenti')}
                >
                    Pacijenti
                </button>

            </nav>

        </aside>
    )
}

export default Sidebar