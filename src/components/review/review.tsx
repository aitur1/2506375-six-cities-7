import { Review as ReviewType } from '../../types/review';
import { RATING_MULTIPLIER } from '../../const';

interface ReviewProps {
  review: ReviewType;
}

const Review = ({ review }: ReviewProps) => {
  const reviewDate = new Date(review.date);

  const formattedDate = reviewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <li className="reviews__item">
      <div className="reviews__user user">
        <div className="reviews__avatar-wrapper user__avatar-wrapper">
          <img
            className="reviews__avatar user__avatar"
            src={review.user.avatarUrl}
            width="54"
            height="54"
            alt={review.user.name}
          />
        </div>

        <span className="reviews__user-name">
          {review.user.name}
        </span>
      </div>

      <div className="reviews__info">
        <div className="reviews__rating rating">
          <div className="reviews__stars rating__stars">
            <span style={{ width: `${review.rating * RATING_MULTIPLIER}%` }} />
            <span className="visually-hidden">
              Оценка: {review.rating} из 5
            </span>
          </div>
        </div>

        <p className="reviews__text">
          {review.comment}
        </p>

        <time
          className="reviews__time"
          dateTime={review.date}
        >
          {formattedDate}
        </time>
      </div>
    </li>
  );
};

export default Review;
