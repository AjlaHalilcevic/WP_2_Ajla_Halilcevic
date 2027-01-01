import { useState } from "react";
import logo from '../assets/logo-laminadent.png'

function AuthForm({ onPrijava }) {

    const [registracija, setRegistracija] = useState(false)
    const [ime, setIme] = useState('')
    const [email, setEmail] = useState('')
    const [lozinka, setLozinka] = useState('')
    const [greska, setGreska] = useState('')
    const [poruka, setPoruka] = useState('')
    const [ucitavanje, setUcitavanje] = useState(false)

    function promijeniFormu() {

        setRegistracija(!registracija)
        setGreska('')
        setPoruka('')
        setLozinka('')
    }

    async function posaljiPodatke(e) {

        e.preventDefault()

        setGreska('')
        setPoruka('')
        setUcitavanje(true)

        const url = registracija
            ? '/api/registracija.php'
            : '/api/prijava.php'

        const podaci = registracija
            ? { ime, email, lozinka }
            : { email, lozinka }

        try {

            const odgovor = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json' 
                },

                body: JSON.stringify(podaci)
            })

            const rezultat = await odgovor.json()

            if (!odgovor.ok || !rezultat.uspjeh) {

                setGreska(
                    rezultat.poruka || 'Došlo je do greške.'
                )

                return

            }

            if (registracija) {

                setPoruka(
                    'Registracija je uspješna. Sada se možete prijaviti.'
                )

                setRegistracija(false)
                setLozinka('')
                setIme('')

            } else {

                onPrijava(rezultat.korisnik)
            }

        } catch {

            setGreska('Nije moguće povezati se sa serverom.')

        } finally {

            setUcitavanje(false)
        }
    }

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-logo">
                    <img
                        src={logo}
                        alt="LaminaDent logo"
                        className="auth-logo-image"
                    />

                    <p>Stomatološka ordinacija</p>
                </div>

                <h2>
                    {registracija
                        ? 'Registracija korisnika'
                        : 'Dobro došli'}
                </h2>

                <p className="auth-description">
                    {registracija
                        ? 'Kreirajte svoj korisnički račun.'
                        : 'Prijavite se za pristup informacionom sistemu.'}
                </p>

                <form
                    className="auth-form"
                    onSubmit={posaljiPodatke}
                >

                    {registracija && (
                        <div className="auth-field">

                            <label htmlFor="ime">
                                Ime i prezime
                            </label>

                            <input
                                id="ime"
                                type="text"
                                value={ime}
                                onChange={(e) =>
                                    setIme(e.target.value)
                                }
                                placeholder="Unesite ime i prezime"
                                maxLength={100}
                                autoComplete="name"
                                required
                            />
                        </div>
                    )}

                    <div className="auth-field">

                        <label htmlFor="email">
                            E-mail adresa
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => 
                                setEmail(e.target.value)
                            }
                            placeholder="Unesite e-mail adresu"
                            maxLength={100}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="auth-field">

                        <label htmlFor="lozinka">
                            Lozinka
                        </label>

                        <input
                            id="lozinka"
                            type="password"
                            value={lozinka}
                            onChange={(e) => 
                                setLozinka(e.target.value)
                            }
                            placeholder="Unesite lozinku"
                            minLength={registracija ? 8 : undefined}
                            autoComplete={
                                registracija
                                    ? 'new-password'
                                    : 'current-password'
                            }
                            required
                        />
                    </div>

                    {greska && (
                        <p className="auth-error" role="alert">
                            {greska}
                        </p>
                    )}

                    {poruka && (
                        <p className="auth-success" role="status">
                            {poruka}
                        </p>
                    )}

                    <button 
                        type="submit"
                        className="auth-button"
                        disabled={ucitavanje}
                    >
                        {ucitavanje
                            ? 'Molimo sačekajte...'
                            : registracija
                                ? 'Registruj se'
                                : 'Prijavi se'}
                    </button>
                </form>

                <div className="auth-switch">

                    <span>
                        {registracija
                            ? 'Već imate račun?'
                            : 'Nemate korisnički račun?'}
                    </span>

                    <button
                        type="button"
                        onClick={promijeniFormu}
                        disabled={ucitavanje}
                    >
                        {registracija
                            ? 'Prijavite se'
                            : 'Registruj se'}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default AuthForm