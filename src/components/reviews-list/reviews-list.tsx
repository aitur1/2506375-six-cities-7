import { memo } from 'react';

import Review from '../review/review';
import { Review as ReviewType } from '../../types/review';

interface ReviewsListProps {
  reviews: ReviewType[];
}

const ReviewsList = ({ reviews }: ReviewsListProps) => {
  const sortedReviews = [...reviews]
    .sort(
      (firstReview, secondReview) =>
        new Date(secondReview.date).getTime() -
        new Date(firstReview.date).getTime()
    )
    .slice(0, 10);

  return (
    <ul className="reviews__list">
      {sortedReviews.map((review) => (
        <Review
          key={review.id}
          review={review}
        />
      ))}
    </ul>
  );
};

export default memo(ReviewsList);
