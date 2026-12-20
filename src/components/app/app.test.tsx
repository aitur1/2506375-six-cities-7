import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

import App from './app';
import rootReducer from '../../store/reducer';
import { AuthorizationStatus } from '../../types/authorization-status';
import { AuthInfo } from '../../types/auth-info';

const api = axios.create();
const mockAdapter = new MockAdapter(api);

const mockUser: AuthInfo = {
  name: 'Test User',
  avatarUrl: '/img/avatar.jpg',
  isPro: false,
  email: 'test@example.com',
  token: 'test-token'
};

const renderApp = (authorizationStatus: AuthorizationStatus) => {
  const initialState = rootReducer(undefined, { type: 'test/init' });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      user: {
        authorizationStatus,
        userInfo: authorizationStatus === AuthorizationStatus.Auth
          ? mockUser
          : null
      }
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api
        }
      })
  });

  return render(
    <Provider store={store}>
      <App />
    </Provider>
  );
};

beforeEach(() => {
  mockAdapter.reset();
  mockAdapter.onGet('/login').reply(401);
  mockAdapter.onGet('/offers').reply(200, []);
  mockAdapter.onGet('/favorite').reply(200, []);
});

describe('App routing', () => {
  it('should render main page', () => {
    window.history.pushState({}, '', '/');

    renderApp(AuthorizationStatus.NoAuth);

    expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
  });

  it('should render login page', () => {
    window.history.pushState({}, '', '/login');

    renderApp(AuthorizationStatus.NoAuth);

    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
  });

  it('should redirect unauthorized user from favorites to login', () => {
    window.history.pushState({}, '', '/favorites');

    renderApp(AuthorizationStatus.NoAuth);

    expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
  });

  it('should render favorites page for authorized user', () => {
    window.history.pushState({}, '', '/favorites');

    renderApp(AuthorizationStatus.Auth);

    expect(screen.getByRole('heading', { name: 'Saved listing' })).toBeInTheDocument();
  });

  it('should redirect authorized user from login to main page', () => {
    window.history.pushState({}, '', '/login');

    renderApp(AuthorizationStatus.Auth);

    expect(screen.getByRole('heading', { name: 'Cities' })).toBeInTheDocument();
  });

  it('should render offer page', () => {
    window.history.pushState({}, '', '/offer/offer-1');

    renderApp(AuthorizationStatus.NoAuth);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should render not found page for unknown route', () => {
    window.history.pushState({}, '', '/unknown');

    renderApp(AuthorizationStatus.NoAuth);

    expect(screen.getByText('404. Page not found')).toBeInTheDocument();
  });
});
