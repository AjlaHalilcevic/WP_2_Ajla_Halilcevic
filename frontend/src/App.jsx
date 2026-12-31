import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import PatientTable from './components/PatientTable.jsx'
import PatientForm from './components/PatientForm.jsx'

import './App.css'

function App() {
  const [pacijenti, setPacijenti] = useState([])
  const [ucitavanje, setUcitavanje] = useState(true)
  const [greska, setGreska] = useState('')
  const [osvjezi, setOsvjezi] = useState(0)
  const [pacijentZaIzmjenu, setPacijentZaIzmjenu] = useState(null)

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

  return (
    <div className="app-layout">

      <Sidebar />

      <main className="main-content">
        
        <header className="page-header" id="pocetna">
          <h1>Pregled ordinacije</h1>
          <p>Dobro došli u informacioni sistem LaminaDent.</p>
        </header>

      <section className="statistics">
        
        <div className='stat-card'>
          <p>Ukupno pacijenata</p>

          <h2> 
            {ucitavanje || greska ? '_' : pacijenti.length}
          </h2>

          <span>Evidentirani pacijenti</span>
        </div>
      
      </section>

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

      <section className='content-card' id="pacijenti">

        <h2>Pacijenti</h2>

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
          />
        )}

      </section>

    </main>

  </div>
  )
}

export default App
