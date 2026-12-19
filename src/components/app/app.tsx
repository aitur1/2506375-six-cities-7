
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import MainPage from '../../pages/main-page/main-page';
import LoginPage from '../../pages/login-page/login-page';
import FavoritesPage from '../../pages/favorites-page/favorites-page';
import OfferPage from '../../pages/offer-page/offer-page';
import NotFoundPage from '../../pages/not-found-page/not-found-page';

import PrivateRoute from '../private-route/private-route';

import { RootState, AppDispatch } from '../../store';
import { checkAuth, fetchOffers } from '../../store/action';
import { AuthorizationStatus } from '../../types/authorization-status';

const App = () => {
  const dispatch = useDispatch<AppDispatch>();

  const offers = useSelector((state: RootState) => state.data.offers);
  const offersStatus = useSelector((state: RootState) => state.data.status);

  const authorizationStatus = useSelector(
    (state: RootState) => state.user.authorizationStatus
  );

  useEffect(() => {
    dispatch(checkAuth());
    dispatch(fetchOffers());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainPage />} />

        <Route
          path="/login"
          element={
            authorizationStatus === AuthorizationStatus.Auth
              ? <Navigate to="/" replace />
              : <LoginPage />
          }
        />

        <Route
          path="/favorites"
          element={
            <PrivateRoute>
              <FavoritesPage offers={offers} />
            </PrivateRoute>
          }
        />

        <Route
          path="/offer/:id"
          element={
            <OfferPage
              offers={offers}
              status={offersStatus}
            />
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
