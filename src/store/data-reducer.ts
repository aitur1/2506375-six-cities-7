
import { createReducer } from '@reduxjs/toolkit';

import {
  fetchOffers,
  fetchOffer,
  fetchNearbyOffers,
  fetchReviews,
  sendReview,
  fetchFavoriteOffers,
  changeFavoriteStatus,
  logout
} from './action';

import { Offer } from '../types/offer';
import { Review } from '../types/review';

interface DataState {
  offers: Offer[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';

  favoriteOffers: Offer[];
  favoriteOffersStatus: 'idle' | 'loading' | 'succeeded' | 'failed';

  offer: Offer | null;
  offerStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  offerNotFound: boolean;

  nearbyOffers: Offer[];
  nearbyOffersStatus: 'idle' | 'loading' | 'succeeded' | 'failed';

  reviews: Review[];
  reviewsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';

  isReviewSending: boolean;
}

const initialState: DataState = {
  offers: [],
  status: 'idle',

  favoriteOffers: [],
  favoriteOffersStatus: 'idle',

  offer: null,
  offerStatus: 'idle',
  offerNotFound: false,

  nearbyOffers: [],
  nearbyOffersStatus: 'idle',

  reviews: [],
  reviewsStatus: 'idle',

  isReviewSending: false
};

const updateFavoriteOffer = (offers: Offer[], updatedOffer: Offer) =>
  offers.map((offer) =>
    offer.id === updatedOffer.id ? updatedOffer : offer
  );

const dataReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(fetchOffers.pending, (state) => {
      state.status = 'loading';
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload.map((offer) => ({
        ...offer,
        isFavorite: state.favoriteOffers.some(
          (favoriteOffer) => favoriteOffer.id === offer.id
        ) || offer.isFavorite
      }));
      state.status = 'succeeded';
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.status = 'failed';
    })

    .addCase(fetchFavoriteOffers.pending, (state) => {
      state.favoriteOffersStatus = 'loading';
    })
    .addCase(fetchFavoriteOffers.fulfilled, (state, action) => {
      state.favoriteOffers = action.payload;
      state.favoriteOffersStatus = 'succeeded';

      state.offers = state.offers.map((offer) => ({
        ...offer,
        isFavorite: action.payload.some(
          (favoriteOffer) => favoriteOffer.id === offer.id
        )
      }));

      if (state.offer) {
        state.offer.isFavorite = action.payload.some(
          (favoriteOffer) => favoriteOffer.id === state.offer?.id
        );
      }

      state.nearbyOffers = state.nearbyOffers.map((offer) => ({
        ...offer,
        isFavorite: action.payload.some(
          (favoriteOffer) => favoriteOffer.id === offer.id
        )
      }));
    })
    .addCase(fetchFavoriteOffers.rejected, (state) => {
      state.favoriteOffersStatus = 'failed';
    })

    .addCase(logout.fulfilled, (state) => {
      state.favoriteOffers = [];
      state.favoriteOffersStatus = 'idle';

      state.offers = state.offers.map((offer) => ({
        ...offer,
        isFavorite: false
      }));

      if (state.offer) {
        state.offer.isFavorite = false;
      }

      state.nearbyOffers = state.nearbyOffers.map((offer) => ({
        ...offer,
        isFavorite: false
      }));
    })

    .addCase(changeFavoriteStatus.fulfilled, (state, action) => {
      const updatedOffer = action.payload;

      state.offers = updateFavoriteOffer(state.offers, updatedOffer);
      state.nearbyOffers = updateFavoriteOffer(
        state.nearbyOffers,
        updatedOffer
      );

      if (state.offer?.id === updatedOffer.id) {
        state.offer = updatedOffer;
      }

      if (updatedOffer.isFavorite) {
        const exists = state.favoriteOffers.some(
          (offer) => offer.id === updatedOffer.id
        );

        if (!exists) {
          state.favoriteOffers.push(updatedOffer);
        }
      } else {
        state.favoriteOffers = state.favoriteOffers.filter(
          (offer) => offer.id !== updatedOffer.id
        );
      }
    })

    .addCase(fetchOffer.pending, (state) => {
      state.offer = null;
      state.offerStatus = 'loading';
      state.offerNotFound = false;
      state.nearbyOffers = [];
      state.reviews = [];
    })
    .addCase(fetchOffer.fulfilled, (state, action) => {
      state.offer = action.payload;
      state.offerStatus = 'succeeded';
    })
    .addCase(fetchOffer.rejected, (state, action) => {
      state.offerStatus = 'failed';
      state.offerNotFound =
        action.error.message?.includes('404') ?? false;
    })

    .addCase(fetchNearbyOffers.pending, (state) => {
      state.nearbyOffersStatus = 'loading';
    })
    .addCase(fetchNearbyOffers.fulfilled, (state, action) => {
      state.nearbyOffers = action.payload;
      state.nearbyOffersStatus = 'succeeded';
    })
    .addCase(fetchNearbyOffers.rejected, (state) => {
      state.nearbyOffersStatus = 'failed';
    })

    .addCase(fetchReviews.pending, (state) => {
      state.reviewsStatus = 'loading';
    })
    .addCase(fetchReviews.fulfilled, (state, action) => {
      state.reviews = action.payload;
      state.reviewsStatus = 'succeeded';
    })
    .addCase(fetchReviews.rejected, (state) => {
      state.reviewsStatus = 'failed';
    })

    .addCase(sendReview.pending, (state) => {
      state.isReviewSending = true;
    })
    .addCase(sendReview.fulfilled, (state, action) => {
      state.reviews.unshift(action.payload);
      state.isReviewSending = false;
    })
    .addCase(sendReview.rejected, (state) => {
      state.isReviewSending = false;
    });
});

export default dataReducer;
