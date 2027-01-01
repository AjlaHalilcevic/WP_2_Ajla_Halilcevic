import { useEffect, useState } from 'react'
import AppointmentTable from './AppointmentTable.jsx'
import AppointmentForm from './AppointmentForm.jsx'

function AppointmentsPage({ pacijenti, ucitavanjePacijenata, greskaPacijenata }) {

    const [termini, setTermini] = useState([])
    const [ucitavanje, setUcitavanje] = useState(true)
    const [greska, setGreska] = useState('')
    const [osvjezi, setOsvjezi] = useState(0)
    const [spremanjeStatusa, setSpremanjeStatusa] = useState(null)
    const [porukaStatusa, setPorukaStatusa] = useState('')
    const [greskaStatusa, setGreskaStatusa] = useState('')

    useEffect(() => {

        let aktivno = true
        
        async function ucitajTermine() {

            try {

                const odgovor = await fetch('/api/termini.php')
                const rezultat = await odgovor.json()

                if (!aktivno) return

                if (odgovor.ok && rezultat.uspjeh) {

                    setTermini(rezultat.podaci)
                    setGreska('')

                } else {

                    setGreska(
                        rezultat.poruka ||
                        'Nije moguće učitati termine.'
                    )
                }

            } catch {

                if (aktivno) {

                    setGreska(
                        'Nije moguće povezati se sa serverom.'
                    )
                }

            } finally {

                if (aktivno) {

                    setUcitavanje(false)
                }
            }
        }

        ucitajTermine()

        return () => {
            aktivno = false
        }
    }, [osvjezi])

    function osvjeziTermine() {

        setUcitavanje(true)
        setGreska('')
        setOsvjezi((prethodno) => prethodno + 1)
    }

    async function promijeniStatus(id, status) {

        const pitanje = status === 'Otkazan'
            ? 'Da li ste sigurni da želite otkazati ovaj termin?'
            : 'Da li ste sigurni da želite označiti termin kao završen?'

        if (!window.confirm(pitanje)) {
            return
        }

        setSpremanjeStatusa(id)
        setPorukaStatusa('')
        setGreskaStatusa('')

        try {

            const odgovor = await fetch(
                `/api/termini.php?id=${id}`,
                {
                    method: 'PUT',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify({
                        status: status
                    }) 
                }
            )

            const rezultat = await odgovor.json()

            if (!odgovor.ok || !rezultat.uspjeh) {

                setGreskaStatusa(
                    rezultat.poruka ||
                    'Nije moguće promijeniti status termina.'
                )

                return
            }

            setPorukaStatusa(
                status === 'Otkazan'
                    ? 'Termin je uspješno otkazan.'
                    : 'Termin je uspješno označen kao završen.'
            )

            osvjeziTermine()

        } catch {

            setGreskaStatusa(
                'Nije moguće povezati se sa serverom.'
            )

        } finally {

            setSpremanjeStatusa(null)
        }
    }

    return (
        <>

            <header className="page-header">

                <h1>Termini</h1>

                <p>
                    Evidencija i pregled zakazanih termina
                    stomatološke ordinacije.
                </p>

            </header>

            {ucitavanjePacijenata && (
                <p>Učitavanje pacijenata...</p>
            )}

            {greskaPacijenata && (
                <p className="error-message">
                    {greskaPacijenata}
                </p>
            )}

            {!ucitavanjePacijenata && 
                !greskaPacijenata && (

                    <AppointmentForm
                        pacijenti={pacijenti}
                        onDodano={osvjeziTermine}
                    />
                )}

            <section className="content-card">

                <h2>Lista termina</h2>

                {porukaStatusa && (
                    <p className="success-message" role="status">
                        {porukaStatusa}
                    </p>
                )}

                {greskaStatusa && (
                    <p className="error-message" role="alert">
                        {greskaStatusa}
                    </p>
                )}

                {ucitavanje && (
                    <p>Učitavanje termina...</p>
                )}

                {greska && (
                    <p className="error-message">
                        {greska}
                    </p>
                )}

                {!ucitavanje && !greska && (
                    <AppointmentTable 
                        termini={termini}
                        onPromjenaStatusa={promijeniStatus}
                        spremanjeStatusa={spremanjeStatusa} 
                    />
                )}

            </section>
        </>
    )
}

export default AppointmentsPage