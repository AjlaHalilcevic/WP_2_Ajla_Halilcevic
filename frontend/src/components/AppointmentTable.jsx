function AppointmentTable({ termini, onPromjenaStatusa, spremanjeStatusa }) {
    
    function formatirajDatum(datum) {

        const [godina, mjesec, dan] = datum.split('-')

        return `${dan}.${mjesec}.${godina}.`
    }

    function klasaStatusa(status) {

        if (status === 'Zakazan') {
            return 'status-zakazan'
        }

        if (status === 'Završen') {
            return 'status-zavrsen'
        }

        if (status === 'Otkazan') {
            return 'status-otkazan'
        }

        return 'status-neutralan'
    }

    return (
        <div className="table-container">

            <table className="patient-table">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Pacijent</th>
                        <th>Datum termina</th>
                        <th>Vrijeme termina</th>
                        <th>Status</th>
                        <th>Akcije</th>
                    </tr>
                </thead>

                <tbody>

                    {termini.map((termin) => (
                        <tr key={termin.id}>

                            <td>{termin.id}</td>

                            <td>
                                {termin.ime} {termin.prezime}
                            </td>
                
                            <td>
                                {formatirajDatum(termin.datum)}
                            </td>

                            <td>
                                {termin.vrijeme.slice(0, 5)}
                            </td>

                            <td>
                                <span
                                    className={
                                        `appointment-status ${klasaStatusa(termin.status)}`
                                    }
                                >
                                    {termin.status}
                                </span>
                            </td>

                            <td>

                                {termin.status === 'Zakazan' ? (
                                    <div className="appointment-actions">

                                        <button
                                            className="complete-button"
                                            disabled={spremanjeStatusa !== null}
                                            onClick={() =>
                                                onPromjenaStatusa(
                                                    termin.id,
                                                    'Završen'
                                                )
                                            }
                                        >
                                            Završi
                                        </button>

                                        <button
                                            className="cancel-appointment-button"
                                            disabled={spremanjeStatusa !== null}
                                            onClick={() =>
                                                onPromjenaStatusa(
                                                    termin.id,
                                                    'Otkazan'
                                                )
                                            }
                                        >
                                            Otkaži
                                        </button>

                                    </div>
                                ) : (

                                    <span className="no-actions">
                                        —
                                    </span>
                                )}

                            </td>

                        </tr>
                    ))}

                    {termini.length === 0 && (
                        <tr>
                            <td colSpan={6}>
                                Nema evidentiranih termina.
                            </td>
                        </tr>
                    )}

                </tbody>

            </table>

        </div>
    )
}

export default AppointmentTable