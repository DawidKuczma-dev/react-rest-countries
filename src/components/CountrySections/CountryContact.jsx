import './CountrySections.css';

// Usunąłem suffixes z propsów
const CountryContact = ({ root, tld, postalCode }) => {
  return (
    <section className="contact">
      <h3>Informacje kontaktowe</h3>
      {root && (
        <div>
          <strong>Kod telefoniczny: </strong>
          {root}
        </div>
      )}
      <div>
        <strong>Domena: </strong>
        {tld?.length > 0 ? tld.join(', ') : 'Brak danych'}
      </div>
      <div>
        <strong>Format kodu pocztowego: </strong>
        {postalCode || 'Brak danych'}
      </div>
    </section>
  );
};

export default CountryContact;
