import { useEffect, useState } from 'react'
import AppointmentTable from './AppointmentTable.jsx'
import AppointmentForm from './AppointmentForm.jsx'

function AppointmentsPage({ pacijenti, ucitavanjePacijenata, greskaPacijenata }) {

    const [termini, setTermini] = useState([])
    const [ucitavanje, setUcitavanje] = useState(true)
    const [greska, setGreska] = useState('')
    const [osvjezi, setOsvjezi] = useState(0)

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

                {ucitavanje && (
                    <p>Učitavanje termina...</p>
                )}

                {greska && (
                    <p className="error-message">
                        {greska}
                    </p>
                )}

                {!ucitavanje && !greska && (
                    <AppointmentTable termini={termini} />
                )}

            </section>
        </>
    )
}

export default AppointmentsPage