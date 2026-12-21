import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

import OfferPage from './offer-page';
import rootReducer from '../../store/reducer';
import { AuthorizationStatus } from '../../types/authorization-status';
import { Offer } from '../../types/offer';
import { Review } from '../../types/review';
import cities from '../../mocks/cities';

const mocks = vi.hoisted(() => ({
  map: vi.fn(),
}));

vi.mock('../../components/map/map', () => ({
  default: mocks.map,
}));

const api = axios.create();
const mockAdapter = new MockAdapter(api);

const mockOffer: Offer = {
  id: 'offer-1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  previewImage: '/img/offer.jpg',
  images: [
    '/img/offer-1.jpg',
    '/img/offer-2.jpg',
    '/img/offer-3.jpg',
    '/img/offer-4.jpg',
    '/img/offer-5.jpg',
    '/img/offer-6.jpg',
    '/img/offer-7.jpg',
  ],
  isPremium: true,
  isFavorite: false,
  rating: 4.5,
  bedrooms: 2,
  maxAdults: 4,
  goods: ['Wi-Fi', 'Kitchen'],
  description: 'A beautiful apartment in the city center.',
  host: {
    name: 'John Smith',
    avatarUrl: '/img/host.jpg',
    isPro: true,
  },
  city: cities[0],
  location: {
    latitude: 48.85661,
    longitude: 2.351499,
    zoom: 13,
  },
};

const mockNearbyOffers: Offer[] = [
  {
    ...mockOffer,
    id: 'offer-2',
    title: 'Nearby apartment 1',
    isPremium: false,
  },
  {
    ...mockOffer,
    id: 'offer-3',
    title: 'Nearby apartment 2',
    isPremium: false,
  },
  {
    ...mockOffer,
    id: 'offer-4',
    title: 'Nearby apartment 3',
    isPremium: false,
  },
  {
    ...mockOffer,
    id: 'offer-5',
    title: 'Nearby apartment 4',
    isPremium: false,
  },
];

const mockReviews: Review[] = [
  {
    id: 'review-1',
    date: '2026-11-15T10:00:00.000Z',
    user: {
      name: 'Jane Smith',
      avatarUrl: '/img/user.jpg',
      isPro: false,
    },
    comment: 'A wonderful place to stay during a city trip.',
    rating: 5,
  },
];

const renderOfferPage = (
  authorizationStatus = AuthorizationStatus.NoAuth,
) => {
  const initialState = rootReducer(undefined, { type: 'test/init' });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      user: {
        ...initialState.user,
        authorizationStatus,
      },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api,
        },
      }),
  });

  const view = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/offer/offer-1']}>
        <Routes>
          <Route path="/offer/:id" element={<OfferPage />} />
          <Route path="/login" element={<h1>Login page</h1>} />
          <Route path="/404" element={<h1>Not found page</h1>} />
          <Route path="/" element={<h1>Main page</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

  return { ...view, store };
};

describe('OfferPage', () => {
  beforeEach(() => {
    mockAdapter.reset();
    mocks.map.mockReset();
    mocks.map.mockReturnValue(<div data-testid="offer-map" />);
  });

  it('should render offer information after successful loading', async () => {
    mockAdapter.onGet('/offers/offer-1').reply(200, mockOffer);
    mockAdapter.onGet('/offers/offer-1/nearby').reply(200, mockNearbyOffers);
    mockAdapter.onGet('/comments/offer-1').reply(200, mockReviews);

    renderOfferPage();

    expect(await screen.findByRole('heading', {
      name: 'Beautiful apartment',
    })).toBeInTheDocument();

    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByText('John Smith')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(screen.getByText('Wi-Fi')).toBeInTheDocument();
    expect(screen.getByText('Kitchen')).toBeInTheDocument();
    expect(screen.getByText('2 Bedrooms')).toBeInTheDocument();
    expect(screen.getByText('Max 4 adults')).toBeInTheDocument();
    expect(screen.getByText('A beautiful apartment in the city center.')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  it('should display no more than six gallery images', async () => {
    mockAdapter.onGet('/offers/offer-1').reply(200, mockOffer);
    mockAdapter.onGet('/offers/offer-1/nearby').reply(200, []);
    mockAdapter.onGet('/comments/offer-1').reply(200, []);

    const { container } = renderOfferPage();

    await screen.findByRole('heading', {
      name: 'Beautiful apartment',
    });

    expect(container.querySelectorAll('.offer__image')).toHaveLength(6);
  });

  it('should show only three nearby offers and include four offers on the map', async () => {
    mockAdapter.onGet('/offers/offer-1').reply(200, mockOffer);
    mockAdapter.onGet('/offers/offer-1/nearby').reply(200, mockNearbyOffers);
    mockAdapter.onGet('/comments/offer-1').reply(200, []);

    renderOfferPage();

    await screen.findByRole('heading', {
      name: 'Beautiful apartment',
    });

    expect(screen.getByText('Nearby apartment 1')).toBeInTheDocument();
    expect(screen.getByText('Nearby apartment 2')).toBeInTheDocument();
    expect(screen.getByText('Nearby apartment 3')).toBeInTheDocument();
    expect(screen.queryByText('Nearby apartment 4')).not.toBeInTheDocument();

    await waitFor(() => {
      expect(mocks.map).toHaveBeenCalledWith(
        expect.objectContaining({
          offers: [mockOffer, ...mockNearbyOffers.slice(0, 3)],
          activeOffer: mockOffer,
          city: mockOffer.city,
        }),
        expect.any(Object),
      );
    });
  });

  it('should navigate to login when unauthorized user clicks bookmark', async () => {
    const user = userEvent.setup();

    mockAdapter.onGet('/offers/offer-1').reply(200, mockOffer);
    mockAdapter.onGet('/offers/offer-1/nearby').reply(200, []);
    mockAdapter.onGet('/comments/offer-1').reply(200, []);

    renderOfferPage();

    await screen.findByRole('heading', {
      name: 'Beautiful apartment',
    });

    await user.click(screen.getByRole('button', {
      name: 'To bookmarks',
    }));

    expect(screen.getByRole('heading', {
      name: 'Login page',
    })).toBeInTheDocument();
  });

  it('should show an error when offer loading fails', async () => {
    mockAdapter.onGet('/offers/offer-1').reply(500);
    mockAdapter.onGet('/offers/offer-1/nearby').reply(200, []);
    mockAdapter.onGet('/comments/offer-1').reply(200, []);

    renderOfferPage();

    expect(await screen.findByRole('heading', {
      name: 'Failed to load offer',
    })).toBeInTheDocument();

    expect(screen.getByText('Please try again later.')).toBeInTheDocument();
  });

  it('should redirect to not found page when offer does not exist', async () => {
    mockAdapter.onGet('/offers/offer-1').reply(404);
    mockAdapter.onGet('/offers/offer-1/nearby').reply(200, []);
    mockAdapter.onGet('/comments/offer-1').reply(200, []);

    renderOfferPage();

    expect(await screen.findByRole('heading', {
      name: 'Not found page',
    })).toBeInTheDocument();
  });
});
