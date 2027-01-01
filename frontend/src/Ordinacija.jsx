import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import PatientTable from './components/PatientTable.jsx'
import PatientForm from './components/PatientForm.jsx'
import StatCard from './components/StatCard.jsx'
import AppointmentsPage from './components/AppointmentsPage.jsx'

import './App.css'

function Ordinacija({ korisnik, onOdjava, odjavaUToku, greskaOdjave }) {
  const [pacijenti, setPacijenti] = useState([])
  const [ucitavanje, setUcitavanje] = useState(true)
  const [greska, setGreska] = useState('')
  const [osvjezi, setOsvjezi] = useState(0)
  const [pacijentZaIzmjenu, setPacijentZaIzmjenu] = useState(null)
  const [porukaBrisanja, setPorukaBrisanja] = useState('')
  const [greskaBrisanja, setGreskaBrisanja] =useState('')
  const [brisanje, setBrisanje] = useState(false)
  const [stranica, setStranica] = useState('pocetna')

  useEffect(() => {

    let aktivno = true
    fetch('/api/pacijenti.php')
      .then((odgovor) => odgovor.json())
      .then((rezultat) => {

        if (!aktivno) return

        if (rezultat.uspjeh) {
          setPacijenti(rezultat.podaci)
        } else {
          setGreska(rezultat.poruka)
        }

      })
      .catch(() => {
        if (aktivno) {
          setGreska('Nije moguce ucitati pacijente.')
        }
      })
      .finally(() => {
        if (aktivno) {
          setUcitavanje(false)
        }
      })

      return () => {
        aktivno = false
      }
  }, [osvjezi])

  async function obrisiPacijenta(pacijent) {

    if (brisanje) return

    const potvrda = window.confirm(
      `Da li ste sigurni da želite obrisati pacijenta ${pacijent.ime} ${pacijent.prezime}?`
    )

    if (!potvrda) return

    setPorukaBrisanja('')
    setGreskaBrisanja('')
    setBrisanje(true)

    try {

      const odgovor = await fetch(
        `/api/pacijenti.php?id=${pacijent.id}`,
        {
          method: 'DELETE'
        }
      )

      const rezultat = await odgovor.json()

      if (odgovor.ok && rezultat.uspjeh) {
        setPorukaBrisanja(
          'Pacijent je uspješno obrisan.'
        )

        setPacijentZaIzmjenu((prethodni) =>
          prethodni?.id === pacijent.id ? null : prethodni
        )

        setUcitavanje(true)
        setGreska('')
        setOsvjezi((prethodni) => prethodni + 1)

      } else {
        setGreskaBrisanja(
          rezultat.poruka || 'Brisanje nije uspjelo.'
        )
      }

    } catch {
      setGreskaBrisanja(
        'Greška pri komunikaciji sa serverom.'
      )
    } finally {

      setBrisanje(false)

    }
    
  }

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

        {}
        {stranica === 'pocetna' && (
          <>
            <header className="page-header">
              <h1>Pregled ordinacije</h1>
              <p>Dobro došli u informacioni sistem LaminaDent.</p>
            </header>

            <section className="statistics">

            <StatCard
              naziv="Ukupno pacijenata"
              vrijednost={
                ucitavanje || greska
                ? '_'
                : pacijenti.length
              }
              opis="Evidentirani pacijenti"
            />

            </section>

            {greska && (
              <p className="error-message">
                {greska}
              </p>
            )}
          </>
        )}
        {}

        {stranica === 'pacijenti' && (
          <>
            <header className="page-header">
              <h1>Pacijenti</h1>
              <p>Evidencija i upravljanje podacima pacijenata ordinacije.</p>
            </header>

            <section className="content-card form-card">

              <PatientForm
                key={pacijentZaIzmjenu?.id ?? 'novi'}
                pacijent={pacijentZaIzmjenu}
                onOdustani={() => setPacijentZaIzmjenu(null)}
                onDodano={() => {
                  setUcitavanje(true)
                  setGreska('')
                  setOsvjezi((prethodni) => prethodni + 1)
                }}
              />
            </section>

            <section className='content-card'>

            <h2>Lista pacijenata</h2>

            {porukaBrisanja && (
              <p className="success-message">
                {porukaBrisanja}
              </p>
            )}

            {greskaBrisanja && (
              <p className="error-message">
                {greskaBrisanja}
              </p>
            )}

            {ucitavanje && (
              <p>Učitavanje podataka...</p>
            )}

            {greska && (
              <p className="error-message">{greska}</p>
            )}

            {!ucitavanje && !greska && (
              <PatientTable 
                pacijenti={pacijenti}
                onIzmijeni={setPacijentZaIzmjenu}
                onObrisi={obrisiPacijenta}
                brisanje={brisanje}
                mozeBrisati={korisnik.uloga === 'admin'}  
              />
            )}
          </section>
        </>
      )}

      {stranica === 'termini' && (
        <AppointmentsPage
          pacijenti={pacijenti}
          ucitavanjePacijenata={ucitavanje}
          greskaPacijenata={greska}  
        />
      )}

    </main>

  </div>
  )
}

export default Ordinacija
