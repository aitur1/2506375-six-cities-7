import { describe, it, expect } from 'vitest';
import dataReducer from './data-reducer';
import {
  fetchOffers,
  fetchFavoriteOffers,
  changeFavoriteStatus,
  fetchOffer,
  fetchNearbyOffers,
  fetchReviews,
  sendReview,
  logout
} from './action';
import { Offer } from '../types/offer';
import { Review } from '../types/review';

const mockOffer: Offer = {
  id: 'offer-1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  previewImage: '/img/offer.jpg',
  isPremium: false,
  isFavorite: false,
  rating: 4,
  city: {
    name: 'Paris',
    location: {
      latitude: 48.85661,
      longitude: 2.351499,
      zoom: 13
    }
  },
  location: {
    latitude: 48.85661,
    longitude: 2.351499,
    zoom: 13
  }
};

const mockReview: Review = {
  id: 'review-1',
  date: '2026-12-20T10:00:00.000Z',
  user: {
    name: 'Test User',
    avatarUrl: '/img/avatar.jpg',
    isPro: false
  },
  comment: 'Very nice apartment',
  rating: 5
};

describe('Data reducer', () => {
  it('should return initial state', () => {
    const state = dataReducer(undefined, { type: 'UNKNOWN_ACTION' });

    expect(state.offers).toEqual([]);
    expect(state.status).toBe('idle');
    expect(state.favoriteOffers).toEqual([]);
    expect(state.offer).toBeNull();
    expect(state.nearbyOffers).toEqual([]);
    expect(state.reviews).toEqual([]);
    expect(state.isReviewSending).toBe(false);
  });

  it('should set offers loading status', () => {
    const state = dataReducer(undefined, fetchOffers.pending('request-id'));

    expect(state.status).toBe('loading');
  });

  it('should save offers after successful loading', () => {
    const state = dataReducer(undefined, fetchOffers.fulfilled([mockOffer], 'request-id'));

    expect(state.offers).toEqual([mockOffer]);
    expect(state.status).toBe('succeeded');
  });

  it('should set offers error status after failed loading', () => {
    const state = dataReducer(undefined, fetchOffers.rejected(
      new Error('Request failed'),
      'request-id'
    ));

    expect(state.status).toBe('failed');
  });

  it('should set offer loading status and clear previous data', () => {
    const initialState = dataReducer(undefined, fetchOffer.fulfilled(
      mockOffer,
      'request-id',
      mockOffer.id
    ));

    const state = dataReducer(initialState, fetchOffer.pending(
      'next-request',
      'offer-2'
    ));

    expect(state.offer).toBeNull();
    expect(state.offerStatus).toBe('loading');
    expect(state.offerNotFound).toBe(false);
    expect(state.reviews).toEqual([]);
    expect(state.nearbyOffers).toEqual([]);
  });

  it('should save offer after successful loading', () => {
    const state = dataReducer(undefined, fetchOffer.fulfilled(
      mockOffer,
      'request-id',
      mockOffer.id
    ));

    expect(state.offer).toEqual(mockOffer);
    expect(state.offerStatus).toBe('succeeded');
  });

  it('should set not found status after 404 error', () => {
    const state = dataReducer(undefined, fetchOffer.rejected(
      new Error('404 Not Found'),
      'request-id',
      mockOffer.id
    ));

    expect(state.offerStatus).toBe('failed');
    expect(state.offerNotFound).toBe(true);
  });

  it('should save nearby offers', () => {
    const state = dataReducer(undefined, fetchNearbyOffers.fulfilled(
      [mockOffer],
      'request-id',
      mockOffer.id
    ));

    expect(state.nearbyOffers).toEqual([mockOffer]);
    expect(state.nearbyOffersStatus).toBe('succeeded');
  });

  it('should save reviews', () => {
    const state = dataReducer(undefined, fetchReviews.fulfilled(
      [mockReview],
      'request-id',
      mockOffer.id
    ));

    expect(state.reviews).toEqual([mockReview]);
    expect(state.reviewsStatus).toBe('succeeded');
  });

  it('should add new review to the beginning of the list', () => {
    const state = dataReducer(undefined, sendReview.fulfilled(
      mockReview,
      'request-id',
      {
        offerId: mockOffer.id,
        comment: mockReview.comment,
        rating: mockReview.rating
      }
    ));

    expect(state.reviews[0]).toEqual(mockReview);
    expect(state.isReviewSending).toBe(false);
  });

  it('should set review sending status', () => {
    const state = dataReducer(undefined, sendReview.pending(
      'request-id',
      {
        offerId: mockOffer.id,
        comment: mockReview.comment,
        rating: mockReview.rating
      }
    ));

    expect(state.isReviewSending).toBe(true);
  });

  it('should save favorite offers', () => {
    const state = dataReducer(undefined, fetchFavoriteOffers.fulfilled(
      [mockOffer],
      'request-id'
    ));

    expect(state.favoriteOffers).toEqual([mockOffer]);
    expect(state.favoriteOffersStatus).toBe('succeeded');
  });

  it('should add offer to favorites', () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };

    const initialState = dataReducer(undefined, fetchOffers.fulfilled(
      [mockOffer],
      'request-id'
    ));

    const state = dataReducer(initialState, changeFavoriteStatus.fulfilled(
      favoriteOffer,
      'favorite-request',
      { offerId: mockOffer.id, status: 1 }
    ));

    expect(state.offers[0].isFavorite).toBe(true);
    expect(state.favoriteOffers).toEqual([favoriteOffer]);
  });

  it('should remove offer from favorites', () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };

    const initialState = dataReducer(undefined, fetchFavoriteOffers.fulfilled(
      [favoriteOffer],
      'request-id'
    ));

    const state = dataReducer(initialState, changeFavoriteStatus.fulfilled(
      mockOffer,
      'favorite-request',
      { offerId: mockOffer.id, status: 0 }
    ));

    expect(state.favoriteOffers).toEqual([]);
  });

  it('should clear favorites after logout', () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };

    const initialState = dataReducer(undefined, fetchFavoriteOffers.fulfilled(
      [favoriteOffer],
      'request-id'
    ));

    const state = dataReducer(initialState, logout.fulfilled(
      undefined,
      'logout-request'
    ));

    expect(state.favoriteOffers).toEqual([]);
    expect(state.favoriteOffersStatus).toBe('idle');
    expect(state.offers).toEqual([]);
  });
});
