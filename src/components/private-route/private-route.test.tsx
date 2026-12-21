import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import PrivateRoute from './private-route';
import rootReducer from '../../store/reducer';
import { AuthorizationStatus } from '../../types/authorization-status';

const renderPrivateRoute = (authorizationStatus: AuthorizationStatus) => {
  const initialState = rootReducer(undefined, { type: 'test/init' });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      user: {
        ...initialState.user,
        authorizationStatus
      }
    }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/favorites']}>
        <Routes>
          <Route
            path="/favorites"
            element={
              <PrivateRoute>
                <h1>Favorites page</h1>
              </PrivateRoute>
            }
          />
          <Route
            path="/login"
            element={<h1>Login page</h1>}
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe('PrivateRoute', () => {
  it('should render children for authorized user', () => {
    renderPrivateRoute(AuthorizationStatus.Auth);

    expect(screen.getByRole('heading', { name: 'Favorites page' })).toBeInTheDocument();
  });

  it('should redirect unauthorized user to login page', () => {
    renderPrivateRoute(AuthorizationStatus.NoAuth);

    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });

  it('should render spinner while authorization status is unknown', () => {
    renderPrivateRoute(AuthorizationStatus.Unknown);

    expect(screen.getByText('Loading offers...')).toBeInTheDocument();
  });
});
