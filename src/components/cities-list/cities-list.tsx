
import { memo } from 'react';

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
}: CitiesListProps) => (
  <section className="locations container">
    <ul className="locations__list tabs__list">
      {cities.map((city) => (
        <li className="locations__item" key={city.name}>
          <a
            className={`locations__item-link tabs__item ${city.name === selectedCity.name ? 'tabs__item--active' : ''
            }`}
            href="#"
            onClick={(event) => {
              event.preventDefault();
              onCityClick(city);
            }}
          >
            <span>{city.name}</span>
          </a>
        </li>
      ))}
    </ul>
  </section>
);

export default memo(CitiesList);
