import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

import OfferCard from './offer-card';
import rootReducer from '../../store/reducer';
import { AuthorizationStatus } from '../../types/authorization-status';
import { Offer } from '../../types/offer';

const api = axios.create();
const mockAdapter = new MockAdapter(api);

const mockOffer: Offer = {
  id: 'offer-1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  previewImage: '/img/offer.jpg',
  isPremium: true,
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

const renderOfferCard = (
  authorizationStatus: AuthorizationStatus,
  offer: Offer = mockOffer,
  onActiveOfferChange = vi.fn()
) => {
  const initialState = rootReducer(undefined, { type: 'test/init' });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      user: {
        ...initialState.user,
        authorizationStatus
      }
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api
        }
      })
  });

  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route
            path="/"
            element={
              <OfferCard
                offer={offer}
                onActiveOfferChange={onActiveOfferChange}
              />
            }
          />
          <Route
            path="/login"
            element={<h1>Login page</h1>}
          />
          <Route
            path="/offer/:id"
            element={<h1>Offer page</h1>}
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return { ...view, store, onActiveOfferChange };
};

describe('OfferCard', () => {
  beforeEach(() => {
    mockAdapter.reset();
  });

  afterEach(() => {
    mockAdapter.resetHandlers();
  });

  it('should render offer information', () => {
    renderOfferCard(AuthorizationStatus.NoAuth);

    expect(screen.getByText('Beautiful apartment')).toBeInTheDocument();
    expect(screen.getByText('apartment')).toBeInTheDocument();
    expect(screen.getByText(/120/)).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('should navigate to offer page after clicking offer title', () => {
    renderOfferCard(AuthorizationStatus.NoAuth);

    fireEvent.click(screen.getByRole('heading', { name: 'Beautiful apartment' }).querySelector('a')!);

    expect(screen.getByRole('heading', { name: 'Offer page' })).toBeInTheDocument();
  });

  it('should navigate to login page when unauthorized user clicks bookmark', () => {
    renderOfferCard(AuthorizationStatus.NoAuth);

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });

  it('should add offer to favorites when authorized user clicks bookmark', async () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };

    mockAdapter.onPost('/favorite/offer-1/1').reply(200, favoriteOffer);

    const { store } = renderOfferCard(AuthorizationStatus.Auth);

    fireEvent.click(screen.getByRole('button', { name: 'To bookmarks' }));

    await waitFor(() => {
      expect(store.getState().data.offers).toEqual([]);
      expect(store.getState().data.favoriteOffers).toEqual([]);
    });

    await waitFor(() => {
      expect(mockAdapter.history.post).toHaveLength(1);
      expect(mockAdapter.history.post[0].url).toBe('/favorite/offer-1/1');
    });
  });

  it('should remove offer from favorites when authorized user clicks bookmark', async () => {
    const favoriteOffer = { ...mockOffer, isFavorite: true };
    const initialState = rootReducer(undefined, { type: 'test/init' });

    mockAdapter.onPost('/favorite/offer-1/0').reply(200, mockOffer);

    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        ...initialState,
        user: {
          ...initialState.user,
          authorizationStatus: AuthorizationStatus.Auth
        },
        data: {
          ...initialState.data,
          favoriteOffers: [favoriteOffer]
        }
      },
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          thunk: {
            extraArgument: api
          }
        })
    });

    render(
      <Provider store={store}>
        <MemoryRouter>
          <OfferCard offer={favoriteOffer} />
        </MemoryRouter>
      </Provider>
    );

    fireEvent.click(screen.getByRole('button', { name: 'In bookmarks' }));

    await waitFor(() => {
      expect(mockAdapter.history.post).toHaveLength(1);
      expect(mockAdapter.history.post[0].url).toBe('/favorite/offer-1/0');
    });
  });

  it('should call onActiveOfferChange when mouse enters and leaves card', () => {
    const onActiveOfferChange = vi.fn();

    const { container } = renderOfferCard(
      AuthorizationStatus.NoAuth,
      mockOffer,
      onActiveOfferChange
    );

    const card = container.querySelector('article');

    fireEvent.mouseEnter(card as HTMLElement);

    expect(onActiveOfferChange).toHaveBeenLastCalledWith(mockOffer);

    fireEvent.mouseLeave(card as HTMLElement);

    expect(onActiveOfferChange).toHaveBeenLastCalledWith(null);
  });
});
