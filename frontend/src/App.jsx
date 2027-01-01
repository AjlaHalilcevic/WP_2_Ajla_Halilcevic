import { useEffect, useState } from 'react'
import AuthForm from './components/AuthForm.jsx'
import Ordinacija from './Ordinacija.jsx'
import KorisnickiPortal from './korisnickiPortal.jsx'

import './Auth.css'

function App() {

    const [korisnik, setKorisnik] = useState(null)
    const [ucitavanje, setUcitavanje] = useState(true)
    const [greska, setGreska] = useState('')
    const [odjavaUToku, setOdjavaUToku] = useState(false)
    const [greskaOdjave, setGreskaOdjave] = useState('')

    useEffect(() => {

        let aktivno = true
        
        async function provjeriSesiju() {

            try {

                const odgovor = await fetch(
                    '/api/trenutni_korisnik.php'
                )

                const rezultat = await odgovor.json()

                if (!aktivno) return

                if (odgovor.ok && rezultat.uspjeh) {

                    setKorisnik(rezultat.korisnik)

                } else if (odgovor.status !== 401) {

                    setGreska('Nije moguće provjeriti sesiju.')
                }

            } catch {

                if (aktivno) {

                    setGreska('Nije moguće povezati se sa serverom.')
                }

            } finally {

                if (aktivno) {

                    setUcitavanje(false)
                }
            }
        }

        provjeriSesiju()

        return () => {
            aktivno = false
        }
    }, [])

    async function odjaviSe() {

        setOdjavaUToku(true)
        setGreskaOdjave('')

        try {

            const odgovor = await fetch('/api/odjava.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            })

            const rezultat = await odgovor.json()

            if (odgovor.ok && rezultat.uspjeh) {

                setKorisnik(null)

            } else {

                setGreskaOdjave(
                    rezultat.poruka || 'Odjava nije uspjela.'
                )
            }

        } catch {

            setGreskaOdjave('Nije moguće izvršiti odjavu.')

        } finally {

            setOdjavaUToku(false)
        }
    }

    if (ucitavanje) {

        return (
            <div className="auth-page">

                <div className="auth-card">

                    <p className="auth-error">{greska}</p>

                    <button
                        className="auth-button"
                        onClick={() => window.location.reload()}
                    >
                        Pokušaj ponovo
                    </button>
                </div>
            </div>
        )
    }

    if (!korisnik) {

        return (
            <AuthForm onPrijava={setKorisnik} />
        )
    }

    if (korisnik.uloga !== 'admin') {

        return (
            <KorisnickiPortal
                korisnik={korisnik}
                onOdjava={odjaviSe}
                odjavaUToku={odjavaUToku}
                greskaOdjave={greskaOdjave}
            />
        )
    }

    return (
        <Ordinacija
            korisnik={korisnik}
            onOdjava={odjaviSe}
            odjavaUToku={odjavaUToku}
            greskaOdjave={greskaOdjave}
        />
    )
}

export default App