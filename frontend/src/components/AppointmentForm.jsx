import { useState } from 'react'

function AppointmentForm({ pacijenti, onDodano}) {

    const [pacijentId, setPacijentId] = useState('')
    const [datum, setDatum] = useState('')
    const [vrijeme, setVrijeme] = useState('')
    const [greska, setGreska] = useState('')
    const [poruka, setPoruka] = useState('')
    const [spremanje, setSpremanje] = useState(false)

    const danas = new Date()

    const minDatum = `${danas.getFullYear()}-${String(
        danas.getMonth() + 1
    ).padStart(2, '0')}-${String(
        danas.getDate()
    ).padStart(2, '0')}`

    async function zakaziTermin(e) {

        e.preventDefault()

        setGreska('')
        setPoruka('')

        if (!pacijentId || !datum || !vrijeme) {

            setGreska('Sva polja su obavezna.')
            return
        }

        if (datum < minDatum) {

            setGreska('Termin ne može biti u prošlosti')
            return
        }

        setSpremanje(true)

        try {

            const odgovor = await fetch('/api/termini.php', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json' 
                },

                body: JSON.stringify({
                    pacijent_id: Number(pacijentId),
                    datum: datum,
                    vrijeme: vrijeme
                })
            })

            const rezultat = await odgovor.json()

            if (!odgovor.ok || !rezultat.uspjeh) {

                setGreska(
                    rezultat.poruka ||
                    'Zakazivanje termina nije uspjelo.'
                )

                return

            }

            setPoruka('Termin je uspješno zakazan.')

            setPacijentId('')
            setDatum('')
            setVrijeme('')

            onDodano()

        } catch {

            setGreska('Nije moguće poveyati se sa serverom.')

        } finally {

            setSpremanje(false)

        }
    }

    return (
        <section className="content-card appointment-form-card">

            <h2>Zakazivanje novog termina</h2>

            <form
                className="appointment-form"
                onSubmit={zakaziTermin}
            >

                <div className="appointment-form-grid">

                    <div className="appointment-field">

                        <label htmlFor="termin-pacijent">
                            Pacijent
                        </label>

                        <select
                            id="termin-pacijent"
                            value={pacijentId}
                            onChange={(e) =>
                                setPacijentId(e.target.value)
                            }
                            required
                        >
                            
                            <option value="">
                                Odaberite pacijenta
                            </option>

                            {pacijenti.map((pacijent) => (
                                <option
                                    key={pacijent.id}
                                    value={pacijent.id}
                                >
                                    {pacijent.ime} {pacijent.prezime}
                                </option>
                            ))}

                        </select>

                    </div>

                    <div className="appointment-field">

                        <label htmlFor="termin-datum">
                            Datum termina
                        </label>

                        <input
                            id="termin-datum"
                            type="date"
                            value={datum}
                            min={minDatum}
                            onChange={(e) =>
                                setDatum(e.target.value)
                            }
                            required
                        />

                    </div>

                    <div className="appointment-field">

                        <label htmlFor="termin-vrijeme">
                            Vrijeme termina
                        </label>

                        <input 
                            id="termin-vrijeme"
                            type="time"
                            value={vrijeme}
                            onChange={(e) =>
                                setVrijeme(e.target.value)
                            }
                            required
                        />

                    </div>

                </div>

                {greska && (
                    <p className="error-message" role="alert">
                        {greska}
                    </p>
                )}

                {poruka && (
                    <p className="success-message" role="status">
                        {poruka}
                    </p>
                )}

                <button
                    type="submit"
                    className="appointment-submit"
                    disabled={spremanje || pacijenti.length === 0}
                >

                    {spremanje
                        ? 'Zakazivanje...'
                        : '+ Zakaži termin'}

                </button>

            </form>

        </section>

    )
}

export default AppointmentForm