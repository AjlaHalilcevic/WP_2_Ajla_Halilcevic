function StatCard({ naziv, vrijednost, opis }) {

    return (
        <div className="stat-card">

            <p>{naziv}</p>

            <h2>{vrijednost}</h2>

            {opis && (
                <span>{opis}</span>
            )}

        </div>
    )
}

export default StatCard