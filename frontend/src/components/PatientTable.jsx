function PatientTable({ pacijenti, onIzmijeni, onObrisi, brisanje, mozeBrisati }) {
return (
    <div className="table-container">

        <table className="patient-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Ime</th>
                    <th>Prezime</th>
                    <th>Telefon</th>
                    <th>Datum rođenja</th>
                    <th>Akcije</th>
                </tr>
            </thead>

            <tbody>
                {pacijenti.map((pacijent) => (
                    <tr key={pacijent.id}>
                        <td>{pacijent.id}</td>
                        <td>{pacijent.ime}</td>
                        <td>{pacijent.prezime}</td>
                        <td>{pacijent.telefon}</td>
                        <td>{pacijent.datum_rodjenja}</td>
                        <td>

                            <div className="table-actions">

                                <button
                                    type="button"
                                    className="edit-button"
                                    onClick={() => onIzmijeni(pacijent)}
                                    disabled={brisanje}
                                >
                                    Izmijeni
                                </button>

                                {mozeBrisati && (

                                    <button
                                        type="button"
                                        className="delete-button"
                                        onClick={() => onObrisi(pacijent)}
                                        disabled={brisanje}
                                    >
                                        Obriši
                                    </button>
                                )}
                            </div>

                        </td>
                    </tr>
                ))}

                {pacijenti.length === 0 && (
                    <tr>
                        <td colSpan="6">
                            Nema evidentiranih pacijenata.
                        </td>
                    </tr>
                )}
            </tbody>

        </table>
    </div>
    )
}

export default PatientTable