import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import NotFoundPage from './not-found-page';

describe('NotFoundPage', () => {
  it('should render not found page', () => {
    render(<NotFoundPage />);

    expect(screen.getByText('404. Page not found')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveAttribute('href', '/');
  });
});
