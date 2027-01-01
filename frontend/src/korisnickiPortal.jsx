import { useState } from 'react'
import Sidebar from './components/Sidebar.jsx'

import './App.css'

function KorisnickiPortal({ korisnik, onOdjava, odjavaUToku, greskaOdjave }) {

    const [stranica, setStranica] = useState('pocetna')

    return (
        <div className="app-layout">

            <Sidebar
                stranica={stranica}
                onPromjena={setStranica}
                korisnik={korisnik}
                onOdjava={onOdjava}
                odjavaUToku={odjavaUToku}
                greskaOdjave={greskaOdjave}
            />

            <main className="main-content">

                <header className="page-header">

                    <h1>Dobro došli, {korisnik.ime}!</h1>

                    <p>
                        Dobro došli na korisnički portal LaminaDent.
                    </p>
                </header>

                <section className="portal-welcome">

                    <h2>Vaš osmijeh je naš prioritet.</h2>

                    <p>
                        LaminaDent vam omogućava jednostavan pristup korisničkom
                        računu i uslugama stomatološke ordinacije.
                    </p>

                </section>

                <section className="content-card">

                    <h2>Moj korisnički račun</h2>

                    <div className="profile-grid">

                        <div className="profile-item">
                            <span>Ime i prezime</span>
                            <strong>{korisnik.ime}</strong>
                        </div>

                        <div className="profile-item">
                            <span>E-mail adresa</span>
                            <strong>{korisnik.email}</strong>
                        </div>

                        <div className="profile-item">
                            <span>Tip korisničkog računa</span>
                            <strong>Korisnik</strong>
                        </div>

                    </div>

                </section>

            </main>

        </div>
    )
}

export default KorisnickiPortal