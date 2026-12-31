function PatientTable({ pacijenti }) {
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
                    </tr>
                ))}

                {pacijenti.length === 0 && (
                    <tr>
                        <td colSpan="5">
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