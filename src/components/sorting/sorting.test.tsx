import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

import Sorting from './sorting';

describe('Sorting', () => {
  it('should render current sorting option', () => {
    render(
      <Sorting
        currentSort="Popular"
        onSortChange={vi.fn()}
      />
    );

    expect(screen.getAllByText('Popular')).toHaveLength(2);
  });

  it('should open sorting options after click', () => {
    const { container } = render(
      <Sorting
        currentSort="Popular"
        onSortChange={vi.fn()}
      />
    );

    const sortingType = container.querySelector('.places__sorting-type');

    fireEvent.click(sortingType as HTMLElement);

    expect(container.querySelector('.places__options')).toHaveClass('places__options--opened');
  });

  it('should change sorting option after click', () => {
    const onSortChange = vi.fn();

    render(
      <Sorting
        currentSort="Popular"
        onSortChange={onSortChange}
      />
    );

    fireEvent.click(screen.getByText('Price: low to high'));

    expect(onSortChange).toHaveBeenCalledTimes(1);
    expect(onSortChange).toHaveBeenCalledWith('Price: low to high');
  });

  it('should close sorting options after selecting option', () => {
    const { container } = render(
      <Sorting
        currentSort="Popular"
        onSortChange={vi.fn()}
      />
    );

    const sortingType = container.querySelector('.places__sorting-type');

    fireEvent.click(sortingType as HTMLElement);
    fireEvent.click(screen.getByText('Top rated first'));

    expect(container.querySelector('.places__options')).not.toHaveClass('places__options--opened');
  });
});
