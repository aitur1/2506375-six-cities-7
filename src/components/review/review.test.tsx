import { render, screen } from '@testing-library/react';

import Review from './review';
import { Review as ReviewType } from '../../types/review';

const mockReview = {
  id: 'review-1',
  comment: 'Wonderful apartment!',
  date: '2026-12-01T10:00:00.000Z',
  rating: 4,
  user: {
    name: 'John',
    avatarUrl: '/img/avatar-1.jpg',
    isPro: false
  }
} as ReviewType;

describe('Review', () => {
  it('should render review information', () => {
    render(<Review review={mockReview} />);

    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('Wonderful apartment!')).toBeInTheDocument();
    expect(screen.getByAltText('John')).toHaveAttribute('src', '/img/avatar-1.jpg');
  });

  it('should display review rating', () => {
    render(<Review review={mockReview} />);

    expect(screen.getByText('Оценка: 4 из 5')).toBeInTheDocument();
    expect(screen.getByText('Оценка: 4 из 5').previousElementSibling).toHaveStyle({
      width: '80%'
    });
  });

  it('should display formatted review date', () => {
    render(<Review review={mockReview} />);

    const timeElement = screen.getByText('декабрь 2026 г.');

    expect(timeElement).toBeInTheDocument();
    expect(timeElement).toHaveAttribute('datetime', mockReview.date);
  });
});
