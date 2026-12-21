import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import Spinner from './spinner';

describe('Spinner', () => {
  it('should render loading message', () => {
    render(<Spinner />);

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
  });

  it('should render spinner container', () => {
    const { container } = render(<Spinner />);

    expect(container.querySelector('.spinner')).toBeInTheDocument();
    expect(container.querySelector('.spinner__circle')).toBeInTheDocument();
  });
});
