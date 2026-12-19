import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './CountryDetails.css';
import CountryHeader from '../../components/CountryHeader/CountryHeader.jsx';
import CountryGeography from '../../components/CountrySections/CountryGeography.jsx';
import CountryCurrencies from '../../components/CountrySections/CountryCurrencies.jsx';
import CountryAdditional from '../../components/CountrySections/CountryAdditional.jsx';
import CountryPopulation from '../../components/CountrySections/CountryPopulation.jsx';
import CountryLanguages from '../../components/CountrySections/CountryLanguages.jsx';
import CountryTraffic from '../../components/CountrySections/CountryTraffic.jsx';
import CountryContact from '../../components/CountrySections/CountryContact.jsx';
import Weather from '../../components/Weather/Weather.jsx';
import CountryMaps from '../../components/CountrySections/CountryMaps.jsx';

const CountryDetails = () => {
  const { cca3 } = useParams();
  const navigate = useNavigate();
  const [country, setCountry] = useState(null);
  const [allCountries, setAllCountries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Pobieranie danych konkretnego państwa
        // Sprawdzamy czy w URL mamy 3-literowy kod, czy naszą zapasową pełną nazwę
        const property = cca3.length === 3 ? 'codes.alpha_3' : 'names.common';
        const countryUrl = `https://api.restcountries.com/countries/v5/${property}/${encodeURIComponent(cca3)}`;

        const countryRes = await fetch(countryUrl, {
          headers: { Authorization: 'Bearer rc_live_2af98da821814151bd62dd55d353a7eb' },
        });

        if (!countryRes.ok) throw new Error(`Błąd HTTP kraju: ${countryRes.status}`);
        const countryJson = await countryRes.json();
        setCountry(countryJson.data.objects[0]);

        // 2. Pobieranie wszystkich państw (do mapowania granic) za pomocą paginacji
        let all = [];
        let offset = 0;
        const limit = 100;
        let hasMore = true;

        while (hasMore) {
          const allUrl = `https://api.restcountries.com/countries/v5?limit=${limit}&offset=${offset}&response_fields=codes.alpha_3,names.common`;
          const allRes = await fetch(allUrl, {
            headers: { Authorization: 'Bearer rc_live_2af98da821814151bd62dd55d353a7eb' },
          });

          if (!allRes.ok) throw new Error(`Błąd HTTP wszystkich państw: ${allRes.status}`);
          const allJson = await allRes.json();
          all = [...all, ...allJson.data.objects];
          hasMore = allJson.data.meta.more;
          offset += limit;
        }

        setAllCountries(all);
        setLoading(false);
      } catch (err) {
        console.error('Błąd pobierania danych szczegółowych:', err);
        setLoading(false);
      }
    };

    fetchData();
  }, [cca3]);

  if (loading) return <p>Ładowanie danych...</p>;
  if (!country) return <p>Nie znaleziono kraju</p>;

  // Dopasowywanie granic państw (v5)
  const getBorderCountryNames = () => {
    if (!country?.borders || allCountries.length === 0) return [];

    return country.borders.map((borderCode) => {
      const match = allCountries.find((c) => c.codes.alpha_3 === borderCode);
      return match?.names.common || borderCode;
    });
  };

  // Bezpieczne wyciąganie Gini z v5 (economy.gini_coefficient)
  const gini = country.economy?.gini_coefficient
    ? `${Object.values(country.economy.gini_coefficient)[0]} (${Object.keys(country.economy.gini_coefficient)[0]})`
    : null;

  const currenciesList = country.currencies ? Object.entries(country.currencies) : [];

  // W v5 języki to tablica obiektów, wyciągamy nazwę angielską
  const languageList = country.languages
    ? country.languages.map((l) => l.english_name || l.native_name)
    : [];

  // Koordynaty przeniesiono z capitalInfo do pierwszego obiektu w capitals
  const lat = country.capitals?.[0]?.coordinates?.lat;
  const lon = country.capitals?.[0]?.coordinates?.lng;

  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY;

  return (
    <div className="country-details">
      <button onClick={() => navigate(-1)}>
        <i className="fa-solid fa-arrow-left"></i>Wróć
      </button>

      <CountryHeader
        name={country.names.common}
        officialName={country.names.official}
        flag={country.flag?.url_svg}
        coatOfArms={undefined} // API v5 usunęło to pole
      />

      <div className="info">
        <CountryGeography
          continent={country.region}
          region={country.subregion}
          capital={country.capitals?.[0]?.name}
          landlocked={country.landlocked}
          area={country.area?.kilometers}
          borders={getBorderCountryNames()} // Wywołujemy funkcję aby przekazać tablicę stringów
          timezones={country.timezones}
        />
        <CountryCurrencies currencies={currenciesList} />
        <CountryPopulation
          population={country.population}
          demonyms={country.demonyms?.eng?.m}
          gini={gini}
        />
        <CountryLanguages languages={languageList} />
        <CountryTraffic signs={country.cars?.signs} side={country.cars?.driving_side} />
        <CountryContact
          root={country.calling_codes?.[0] ? `+${country.calling_codes[0]}` : ''}
          suffixes={[]} // W v5 nie ma już suffixów, wszystko to jeden kod
          tld={country.tlds}
          postalCode={country.postal_code?.format}
        />
        <CountryAdditional
          unMember={country.classification?.un_member}
          independent={country.classification?.sovereign}
          status={country.classification?.iso_status}
          startOfWeek={country.date?.start_of_week}
        />
        <Weather capital={country.capitals?.[0]?.name} lat={lat} lon={lon} apiKey={apiKey} />
        <CountryMaps
          googleMaps={country.links?.google_maps}
          openStreetMaps={country.links?.open_street_maps}
        />
      </div>
    </div>
  );
};

export default CountryDetails;
