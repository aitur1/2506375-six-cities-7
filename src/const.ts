export const RATING_MULTIPLIER = 20;
export const MAX_OFFER_IMAGES = 6;
export const MAX_NEARBY_OFFERS = 3;
export const MAX_REVIEWS_COUNT = 10;

export const FAVORITE_STATUS = {
  REMOVE: 0,
  ADD: 1
} as const;

export const MIN_REVIEW_LENGTH = 50;
export const MAX_REVIEW_LENGTH = 250;

export const REVIEW_RATINGS = [
  { value: 5, title: 'perfect' },
  { value: 4, title: 'good' },
  { value: 3, title: 'not bad' },
  { value: 2, title: 'badly' },
  { value: 1, title: 'terribly' }
] as const;
