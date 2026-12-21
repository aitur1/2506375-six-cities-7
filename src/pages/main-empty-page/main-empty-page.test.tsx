import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import MainEmptyPage from './main-empty-page';

describe('MainEmptyPage', () => {
  it('should render empty page with city name', () => {
    render(<MainEmptyPage cityName="Paris" />);

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/in Paris/)).toBeInTheDocument();
  });
});
