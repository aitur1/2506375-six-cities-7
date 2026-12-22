import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import ReviewsList from './reviews-list';
import { Review as ReviewType } from '../../types/review';

vi.mock('../review/review', () => ({
  default: ({ review }: { review: ReviewType }) => (
    <li data-testid="review-item">
      <span>{review.comment}</span>
    </li>
  )
}));

const mockReviews = [
  {
    id: 'review-1',
    comment: 'Wonderful apartment!',
    date: '2026-12-01T10:00:00.000Z',
    rating: 5,
    user: {
      name: 'John',
      avatarUrl: '/img/avatar-1.jpg',
      isPro: false
    }
  },
  {
    id: 'review-2',
    comment: 'Everything was great!',
    date: '2026-12-02T10:00:00.000Z',
    rating: 4,
    user: {
      name: 'Mary',
      avatarUrl: '/img/avatar-2.jpg',
      isPro: true
    }
  }
] as ReviewType[];

describe('ReviewsList', () => {
  it('should render all reviews', () => {
    render(<ReviewsList reviews={mockReviews} />);

    expect(screen.getAllByTestId('review-item')).toHaveLength(2);
    expect(screen.getByText('Wonderful apartment!')).toBeInTheDocument();
    expect(screen.getByText('Everything was great!')).toBeInTheDocument();
  });

  it('should render empty list when there are no reviews', () => {
    const { container } = render(<ReviewsList reviews={[]} />);

    expect(container.querySelector('.reviews__list')).toBeInTheDocument();
    expect(screen.queryAllByTestId('review-item')).toHaveLength(0);
  });

  it('should render reviews inside a list', () => {
    render(<ReviewsList reviews={mockReviews} />);

    expect(screen.getByRole('list')).toHaveClass('reviews__list');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('should sort reviews from newest to oldest', () => {
    render(<ReviewsList reviews={mockReviews} />);

    const reviews = screen.getAllByTestId('review-item');

    expect(reviews[0]).toHaveTextContent('Everything was great!');
    expect(reviews[1]).toHaveTextContent('Wonderful apartment!');
  });

  it('should render no more than 10 reviews', () => {
    const reviews = Array.from({ length: 12 }, (_, index) => ({
      ...mockReviews[0],
      id: `review-${index}`,
      comment: `Review number ${index}`,
      date: `2026-12-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`
    }));

    render(<ReviewsList reviews={reviews} />);

    expect(screen.getAllByTestId('review-item')).toHaveLength(10);
    expect(screen.getByText('Review number 11')).toBeInTheDocument();
    expect(screen.queryByText('Review number 0')).not.toBeInTheDocument();
  });
});
