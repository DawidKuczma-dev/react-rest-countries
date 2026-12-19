import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import CountryCard from '../../components/CountryCard/CountryCard.jsx';
import SearchBar from '../../components/SearchBar/SearchBar.jsx';
import TopBar from '../../components/TopBar/TopBar.jsx';

const Home = () => {
  const [countries, setCountries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchBy, setSearchBy] = useState('name');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [sortOption, setSortOption] = useState('name-asc');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllCountries = async () => {
      try {
        let allCountries = [];
        let offset = 0;
        const limit = 100;
        let hasMore = true;

        while (hasMore) {
          // Zaktualizowany URL z nowymi nazwami parametrów i pól
          const url = `https://api.restcountries.com/countries/v5?limit=${limit}&offset=${offset}&response_fields=codes.alpha_3,flag.url_svg,names.common,region,capitals`;

          const res = await fetch(url, {
            headers: {
              Authorization: 'Bearer rc_live_2af98da821814151bd62dd55d353a7eb',
            },
          });

          if (!res.ok) throw new Error(`Błąd HTTP: ${res.status}`);

          const json = await res.json();

          // Zbieramy dane do jednej tablicy
          allCountries = [...allCountries, ...json.data.objects];

          // Sprawdzamy, czy API mówi nam, że są kolejne strony
          hasMore = json.data.meta.more;
          offset += limit;
        }

        setCountries(allCountries);
        setLoading(false);
      } catch (err) {
        console.error('Błąd pobierania danych:', err);
        setLoading(false);
      }
    };

    fetchAllCountries();
  }, []);

  if (loading) return <p>Ładowanie danych...</p>;

  const handleSearchTerm = (e) => setSearchTerm(e.target.value);

  const handleToggleSearchBy = () => {
    setSearchBy((prev) => (prev === 'name' ? 'capital' : 'name'));
  };

  const handleRegionChange = (region) => setSelectedRegion(region);

  // Matching countries
  const filteredCountries = countries.filter((country) => {
    const matchRegion = selectedRegion === 'All' || country.region === selectedRegion;

    const matchSearch =
      searchBy === 'name'
        ? country.names.common.toLowerCase().includes(searchTerm.toLowerCase())
        : // Zmiana: dodane .name, bo capital to teraz obiekt
          country.capitals?.[0]?.name.toLowerCase().includes(searchTerm.toLowerCase());

    return matchRegion && matchSearch;
  });

  //Sorting matched countries
  filteredCountries.sort((a, b) => {
    switch (sortOption) {
      case 'name-asc':
        return searchBy === 'name'
          ? a.names.common.localeCompare(b.names.common)
          : (a.capitals?.[0]?.name || '').localeCompare(b.capitals?.[0]?.name || '');
      case 'name-desc':
        return searchBy === 'name'
          ? b.names.common.localeCompare(a.names.common)
          : (b.capitals?.[0]?.name || '').localeCompare(a.capitals?.[0]?.name || '');
      default:
        return 0;
    }
  });

  const handleRandomCountry = () => {
    const randomIndex = Math.floor(Math.random() * filteredCountries.length);
    const randomCountry = filteredCountries[randomIndex];

    // Jeśli nie ma kodu alpha_3, użyj jako ID pełnej nazwy państwa
    const countryId = randomCountry.codes?.alpha_3 || randomCountry.names.common;
    navigate(`/country/${countryId}`);
  };

  return (
    <div className="wrapper">
      <SearchBar
        searchTerm={searchTerm}
        onSearchChange={handleSearchTerm}
        searchBy={searchBy}
        onToggleSearchBy={handleToggleSearchBy}
      />
      <TopBar
        resultCount={filteredCountries.length}
        sortOption={sortOption}
        onSortChange={setSortOption}
        selectedRegion={selectedRegion}
        onRegionChange={handleRegionChange}
        onRandomClick={handleRandomCountry}
      />

      <div className="countries">
        {filteredCountries.map((country, index) => {
          // Gwarantujemy unikalny klucz nawet dla państw bez kodu ISO
          const uniqueId = country.codes?.alpha_3 || country.names.common || `fallback-${index}`;

          return (
            <CountryCard
              key={uniqueId}
              id={uniqueId}
              flag={country.flag?.url_svg}
              name={country.names.common}
              region={country.region}
              capital={country.capitals?.[0]?.name || 'Brak'}
            />
          );
        })}
      </div>
    </div>
  );
};

export default Home;
