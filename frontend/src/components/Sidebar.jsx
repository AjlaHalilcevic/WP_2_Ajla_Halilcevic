import logo from '../assets/logo-laminadent.png'

function Sidebar({ stranica, onPromjena, korisnik, onOdjava, odjavaUToku, greskaOdjave }) {
    return (
        <aside className="sidebar">

            <div className='sidebar-brand'>

                <img 
                    src={logo}
                    alt="LaminaDent logo"
                    className="sidebar-logo"
                />
    
            </div>

            <nav className="navigation">

                <button
                    className={
                        stranica === 'pocetna'
                            ? 'active' : ''}
                    onClick={() => onPromjena('pocetna')}
                >
                    Početna
                </button>

                {korisnik.uloga === 'admin' && (
                    <button
                        className={
                            stranica === 'pacijenti'
                                ? 'active' : ''}
                        onClick={() => onPromjena('pacijenti')}
                    >
                        Pacijenti
                    </button>
                )}

                {korisnik.uloga === 'admin' && (
                    <button
                        className={
                            stranica === 'termini' 
                                ? 'active' : ''}
                        onClick={() => onPromjena('termini')}
                    >
                        Termini
                    </button>
                )}

            </nav>

            <div className="sidebar-user">

                <div className="user-avatar">
                    {korisnik.ime.charAt(0).toUpperCase()}
                </div>

                <div className="user-information">

                    <h4>{korisnik.ime}</h4>

                    <span className="user-role">
                        {korisnik.uloga === 'admin'
                            ? 'Administrator'
                            : 'Korisnik'}
                    </span>
                </div>

                {greskaOdjave && (
                    <p className="logout-error" role="alert">
                        {greskaOdjave}
                    </p>
                )}

                <button
                    className="logout-button"
                    onClick={onOdjava}
                    disabled={odjavaUToku}
                >
                    {odjavaUToku
                        ? 'Odjavljivanje...'
                        : 'Odjavi se'}
                </button>
            </div>
        </aside>
    )
}

export default Sidebar