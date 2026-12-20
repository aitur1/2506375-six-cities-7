import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import CitiesList from './cities-list';
import cities from '../../mocks/cities';

describe('CitiesList', () => {
  it('should render all cities', () => {
    const onCityClick = vi.fn();

    render(
      <CitiesList
        cities={cities}
        selectedCity={cities[0]}
        onCityClick={onCityClick}
      />
    );

    cities.forEach((city) => {
      expect(screen.getByText(city.name)).toBeInTheDocument();
    });
  });

  it('should mark selected city as active', () => {
    const onCityClick = vi.fn();

    render(
      <CitiesList
        cities={cities}
        selectedCity={cities[1]}
        onCityClick={onCityClick}
      />
    );

    const selectedCityLink = screen.getByText(cities[1].name).closest('a');

    expect(selectedCityLink).toHaveClass('tabs__item--active');
  });

  it('should call onCityClick when city is clicked', () => {
    const onCityClick = vi.fn();

    render(
      <CitiesList
        cities={cities}
        selectedCity={cities[0]}
        onCityClick={onCityClick}
      />
    );

    fireEvent.click(screen.getByText(cities[1].name));

    expect(onCityClick).toHaveBeenCalledTimes(1);
    expect(onCityClick).toHaveBeenCalledWith(cities[1]);
  });
});
