import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

import LoginPage from './login-page';
import rootReducer from '../../store/reducer';
import { AuthorizationStatus } from '../../types/authorization-status';
import { AuthInfo } from '../../types/auth-info';
import cities from '../../mocks/cities';

const api = axios.create();
const mockAdapter = new MockAdapter(api);

const mockUser: AuthInfo = {
  name: 'Test User',
  avatarUrl: '/img/avatar.jpg',
  isPro: false,
  email: 'test@example.com',
  token: 'test-token'
};

const renderLoginPage = () => {
  const initialState = rootReducer(undefined, { type: 'test/init' });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      user: {
        ...initialState.user,
        authorizationStatus: AuthorizationStatus.NoAuth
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
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<h1>Main page</h1>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return store;
};

beforeEach(() => {
  mockAdapter.reset();
  localStorage.clear();
});

describe('LoginPage', () => {
  it('should render login form', () => {
    renderLoginPage();

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('type', 'email');
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('should validate password using letter and number pattern', () => {
    renderLoginPage();

    const passwordInput = screen.getByLabelText('Password');

    expect(passwordInput).toHaveAttribute(
      'pattern',
      '(?=.*[A-Za-z])(?=.*[0-9]).+'
    );
  });

  it('should redirect to main page after successful login', async () => {
    const user = userEvent.setup();
    const store = renderLoginPage();

    mockAdapter.onPost('/login').reply(200, mockUser);

    await user.type(screen.getByLabelText('E-mail'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'test123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('heading', { name: 'Main page' })).toBeInTheDocument();
    expect(store.getState().user.authorizationStatus).toBe(AuthorizationStatus.Auth);
    expect(localStorage.getItem('six-cities-token')).toBe('test-token');
  });

  it('should show error message after failed login', async () => {
    const user = userEvent.setup();

    renderLoginPage();

    mockAdapter.onPost('/login').reply(401);

    await user.type(screen.getByLabelText('E-mail'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'test123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Something went wrong. Please check your email and password.'
    );
  });

  it('should navigate to main page after clicking random city', async () => {
    const user = userEvent.setup();
    const store = renderLoginPage();

    const cityButton = screen.getByRole('button', {
      name: new RegExp(cities.map((city) => city.name).join('|'))
    });

    const selectedCity = cities.find(
      (city) => city.name === cityButton.textContent
    );

    await user.click(cityButton);

    expect(await screen.findByRole('heading', { name: 'Main page' })).toBeInTheDocument();
    expect(store.getState().app.city).toEqual(selectedCity);
  });
});
