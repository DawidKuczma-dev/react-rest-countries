import './CountrySections.css';

const CountryGeography = ({ continent, region, capital, landlocked, area, borders, timezones }) => {
  const formatter = new Intl.NumberFormat('pl-PL');
  // Usunąłem const bordersNames = borders(); - używam propsa bezpośrednio

  return (
    <section className="geography">
      <h3>Geografia</h3>
      <div>
        <strong>Kontynent: </strong>
        {continent}
        {region && ` (${region})`}
      </div>
      {capital && (
        <div>
          <strong>Stolica: </strong>
          {capital} {/* Usunięto .join() */}
        </div>
      )}
      <div>
        <strong>Dostęp do otwartego morza: </strong>
        {landlocked ? 'Nie' : 'Tak'}
      </div>
      <div>
        <strong>Powierzchnia: </strong>
        {formatter.format(area)} km²
      </div>

      {borders && borders.length > 0 && (
        <div>
          <strong>Graniczy z: </strong>
          {borders.join(', ')}
        </div>
      )}

      <div>
        <strong>{timezones.length === 1 ? 'Strefa czasowa' : 'Strefy czasowe'}: </strong>
        {timezones.join(', ')}
      </div>
    </section>
  );
};

export default CountryGeography;
