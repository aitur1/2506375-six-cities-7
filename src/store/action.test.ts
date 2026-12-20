import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { configureMockStore } from '@jedmao/redux-mock-store';
import MockAdapter from 'axios-mock-adapter';
import thunk from 'redux-thunk';
import axios from 'axios';

import {
  fetchOffers,
  fetchFavoriteOffers,
  changeFavoriteStatus,
  fetchOffer,
  fetchNearbyOffers,
  fetchReviews,
  sendReview
} from './action';

import { Offer } from '../types/offer';
import { Review } from '../types/review';

const api = axios.create();
const mockAdapter = new MockAdapter(api);
const middlewares = [thunk.withExtraArgument(api)];
const mockStore = configureMockStore(middlewares);

const dispatchAsync = (
  store: ReturnType<typeof mockStore>,
  action: unknown
) => (
  store.dispatch as unknown as (action: unknown) => Promise<unknown>
)(action);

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

describe('Async actions', () => {
  beforeEach(() => {
    mockAdapter.reset();
  });

  afterEach(() => {
    mockAdapter.resetHandlers();
  });

  it('should fetch offers', async () => {
    mockAdapter.onGet('/offers').reply(200, [mockOffer]);

    const store = mockStore({
      data: { status: 'idle' }
    });

    await dispatchAsync(store, fetchOffers());

    const actions = store.getActions();

    expect(actions[0].type).toBe(fetchOffers.pending.type);
    expect(actions[1].type).toBe(fetchOffers.fulfilled.type);
    expect(actions[1].payload).toEqual([mockOffer]);
  });

  it('should handle offers loading error', async () => {
    mockAdapter.onGet('/offers').reply(500);

    const store = mockStore({
      data: { status: 'idle' }
    });

    await dispatchAsync(store, fetchOffers());

    const actions = store.getActions();

    expect(actions[1].type).toBe(fetchOffers.rejected.type);
  });

  it('should fetch favorite offers', async () => {
    mockAdapter.onGet('/favorite').reply(200, [mockOffer]);

    const store = mockStore({});

    await dispatchAsync(store, fetchFavoriteOffers());

    const actions = store.getActions();

    expect(actions[1].type).toBe(fetchFavoriteOffers.fulfilled.type);
    expect(actions[1].payload).toEqual([mockOffer]);
  });

  it('should change favorite status', async () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };

    mockAdapter.onPost('/favorite/offer-1/1').reply(200, favoriteOffer);

    const store = mockStore({});

    await dispatchAsync(store, changeFavoriteStatus({
      offerId: 'offer-1',
      status: 1
    }));

    const actions = store.getActions();

    expect(actions[1].type).toBe(changeFavoriteStatus.fulfilled.type);
    expect(actions[1].payload).toEqual(favoriteOffer);
  });

  it('should fetch offer by id', async () => {
    mockAdapter.onGet('/offers/offer-1').reply(200, mockOffer);

    const store = mockStore({});

    await dispatchAsync(store, fetchOffer('offer-1'));

    const actions = store.getActions();

    expect(actions[1].type).toBe(fetchOffer.fulfilled.type);
    expect(actions[1].payload).toEqual(mockOffer);
  });

  it('should fetch nearby offers', async () => {
    mockAdapter.onGet('/offers/offer-1/nearby').reply(200, [mockOffer]);

    const store = mockStore({});

    await dispatchAsync(store, fetchNearbyOffers('offer-1'));

    const actions = store.getActions();

    expect(actions[1].type).toBe(fetchNearbyOffers.fulfilled.type);
    expect(actions[1].payload).toEqual([mockOffer]);
  });

  it('should fetch reviews', async () => {
    mockAdapter.onGet('/comments/offer-1').reply(200, [mockReview]);

    const store = mockStore({});

    await dispatchAsync(store, fetchReviews('offer-1'));

    const actions = store.getActions();

    expect(actions[1].type).toBe(fetchReviews.fulfilled.type);
    expect(actions[1].payload).toEqual([mockReview]);
  });

  it('should send review', async () => {
    mockAdapter.onPost('/comments/offer-1').reply(200, mockReview);

    const store = mockStore({});

    await dispatchAsync(store, sendReview({
      offerId: 'offer-1',
      comment: 'Very nice apartment',
      rating: 5
    }));

    const actions = store.getActions();

    expect(actions[1].type).toBe(sendReview.fulfilled.type);
    expect(actions[1].payload).toEqual(mockReview);
  });
});
