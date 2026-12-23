import { memo } from 'react';
import type { MouseEvent } from 'react';

import { City } from '../../types/city';

interface CitiesListProps {
  cities: City[];
  selectedCity: City;
  onCityClick: (city: City) => void;
}

const CitiesList = ({
  cities,
  selectedCity,
  onCityClick
}: CitiesListProps) => {
  const handleCityClick = (event: MouseEvent<HTMLAnchorElement>, city: City) => {
    event.preventDefault();
    onCityClick(city);
  };

  return (
    <section className="locations container">
      <ul className="locations__list tabs__list">
        {cities.map((city) => (
          <li className="locations__item" key={city.name}>
            <a
              className={`locations__item-link tabs__item ${city.name === selectedCity.name ? 'tabs__item--active' : ''
              }`}
              href="#"
              onClick={(event) => handleCityClick(event, city)}
            >
              <span>{city.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

const MemoizedCitiesList = memo(CitiesList);

export default MemoizedCitiesList;
