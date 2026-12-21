import { useState, FormEvent, ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { AppDispatch, RootState } from '../../store';
import { sendReview } from '../../store/action';

const MIN_REVIEW_LENGTH = 50;
const MAX_REVIEW_LENGTH = 250;

interface CommentFormProps {
  offerId: string;
}

const CommentForm = ({ offerId }: CommentFormProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const isReviewSending = useSelector(
    (state: RootState) => state.data.isReviewSending
  );

  const [rating, setRating] = useState('');
  const [review, setReview] = useState('');
  const [error, setError] = useState('');

  const handleFormSubmit = (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();

    if (
      rating === '' ||
      review.length < MIN_REVIEW_LENGTH ||
      review.length > MAX_REVIEW_LENGTH ||
      isReviewSending
    ) {
      return;
    }

    setError('');

    dispatch(sendReview({
      offerId,
      comment: review,
      rating: Number(rating)
    }))
      .unwrap()
      .then(() => {
        setRating('');
        setReview('');
      })
      .catch(() => {
        setError('Failed to send review. Please try again.');
      });
  };

  const handleRatingChange = (evt: ChangeEvent<HTMLInputElement>) => {
    setRating(evt.target.value);
  };

  const handleReviewChange = (evt: ChangeEvent<HTMLTextAreaElement>) => {
    setReview(evt.target.value);
  };

  const isSubmitDisabled =
    rating === '' ||
    review.length < MIN_REVIEW_LENGTH ||
    review.length > MAX_REVIEW_LENGTH ||
    isReviewSending;

  return (
    <form
      className="reviews__form form"
      action="#"
      method="post"
      onSubmit={handleFormSubmit}
    >
      <label className="reviews__label form__label" htmlFor="review">
        Your review
      </label>

      <div className="reviews__rating-form form__rating">
        {[
          { value: 5, title: 'perfect' },
          { value: 4, title: 'good' },
          { value: 3, title: 'not bad' },
          { value: 2, title: 'badly' },
          { value: 1, title: 'terribly' }
        ].map(({ value, title }) => (
          <div key={value}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={value}
              id={`${value}-stars`}
              type="radio"
              checked={rating === String(value)}
              onChange={handleRatingChange}
              disabled={isReviewSending}
            />

            <label
              htmlFor={`${value}-stars`}
              className="reviews__rating-label form__rating-label"
              title={title}
            >
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star"></use>
              </svg>
            </label>
          </div>
        ))}
      </div>

      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={review}
        onChange={handleReviewChange}
        minLength={MIN_REVIEW_LENGTH}
        disabled={isReviewSending}
      />

      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set{' '}
          <span className="reviews__star">rating</span> and describe your stay
          with at least{' '}
          <b className="reviews__text-amount">{MIN_REVIEW_LENGTH} characters</b>.
        </p>

        {error && <p role="alert">{error}</p>}

        <button
          className="reviews__submit form__submit button"
          type="submit"
          disabled={isSubmitDisabled}
        >
          {isReviewSending ? 'Sending...' : 'Submit'}
        </button>
      </div>
    </form>
  );
};

export default CommentForm;
