import { useState } from "react"

function PatientForm({ onDodano }) {

    const pocetniPodaci = {
        ime: '',
        prezime: '',
        telefon: '',
        datum_rodjenja: '',
    }

    const [podaci, setPodaci] = useState(pocetniPodaci)
    const [poruka, setPoruka] = useState('')
    const [greska, setGreska] = useState('')
    const [spremanje, setSpremanje] = useState(false)

    function promjenaUnosa(e) {
        const { name, value } = e.target 
        
        setPodaci((prethodni) => ({
            ...prethodni,
            [name]: value
        }))
    }

    async function dodajPacijenta(e) {

        e.preventDefault()

        setPoruka('')
        setGreska('')
        setSpremanje(true)

        try {
            const odgovor = await fetch('/api/pacijenti.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }, 
                body: JSON.stringify(podaci)
            })

            const rezultat = await odgovor.json()

            if (odgovor.ok && rezultat.uspjeh) {

                setPoruka('Pacijent je uspješno dodat.')
                setPodaci(pocetniPodaci)

                onDodano()

            } else {
                setGreska(rezultat.poruka || 'Dodavanje nije uspjelo.')
            }
        } catch {
            setGreska('Greška pri komunikaciji sa serverom.')
        } finally {
            setSpremanje(false)
        }
    }

    return (

        <form
            className="patitent-form"
            onSubmit={dodajPacijenta}
        >
            <h2>Dodavanje pacijenta</h2>

            <div className="form-grid">

                <div className="form-group">
                    <label htmlFor="ime">Ime</label>

                    <input
                        id="ime"
                        type="text"
                        name="ime"
                        placeholder="Unesite ime"
                        value={podaci.ime}
                        onChange={promjenaUnosa}
                        maxLength={50}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="prezime">Prezime</label>

                    <input
                        id="prezime"
                        type="text"
                        name="prezime"
                        placeholder="Unesite prezime"
                        value={podaci.prezime}
                        onChange={promjenaUnosa}
                        maxLength={50}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="telefon">Telefon</label>

                    <input
                        id="telefon"
                        type="tel"
                        name="telefon"
                        placeholder="061 000 000"
                        value={podaci.telefon}
                        onChange={promjenaUnosa}
                        pattern="[+]?[0-9][0-9\s\-]*[0-9]"
                        minLength={7}
                        maxLength={20}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="datum_rodjenja">
                        DAtum rođenja
                    </label>

                    <input
                        id="datum_rodjenja"
                        type="date"
                        name="datum_rodjenja"
                        value={podaci.datum_rodjenja}
                        onChange={promjenaUnosa}
                        required
                    />
                </div>

            </div>

            {poruka && (
                <p className="success-message">{poruka}</p>
            )}

            {greska && (
                <p className="error-message">{greska}</p>
            )}

            <button
                type="submit"
                className="primary-button"
                disabled={spremanje}
            >

                {spremanje ? 'Spremanje...' : '+ Dodaj pacijenta'}
            </button>

        </form>
    )
}

export default PatientForm