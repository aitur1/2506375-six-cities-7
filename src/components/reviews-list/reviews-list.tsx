import { memo } from 'react';

import Review from '../review/review';
import { Review as ReviewType } from '../../types/review';

interface ReviewsListProps {
  reviews: ReviewType[];
}

const ReviewsList = ({ reviews }: ReviewsListProps) => (
  <ul className="reviews__list">
    {reviews.map((review) => (
      <Review
        key={review.id}
        review={review}
      />
    ))}
  </ul>
);

export default memo(ReviewsList);
