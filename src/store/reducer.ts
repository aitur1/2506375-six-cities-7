import { createReducer } from '@reduxjs/toolkit';

import {
  changeCity,
  fetchOffers,
  checkAuth,
  login,
  logout
} from './action';

import cities from '../mocks/cities';
import { City } from '../types/city';
import { Offer } from '../types/offer';
import { AuthInfo } from '../types/auth-info';
import { AuthorizationStatus } from '../types/authorization-status';

interface State {
  city: City;
  offers: Offer[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  authorizationStatus: AuthorizationStatus;
  userInfo: AuthInfo | null;
}

const initialState: State = {
  city: cities[0],
  offers: [],
  status: 'idle',
  authorizationStatus: AuthorizationStatus.Unknown,
  userInfo: null
};

const offersData = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })

    .addCase(fetchOffers.pending, (state) => {
      state.status = 'loading';
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.status = 'succeeded';
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.status = 'failed';
    })

    .addCase(checkAuth.fulfilled, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Auth;
      state.userInfo = action.payload;
    })
    .addCase(checkAuth.rejected, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.userInfo = null;
    })

    .addCase(login.fulfilled, (state, action) => {
      state.authorizationStatus = AuthorizationStatus.Auth;
      state.userInfo = action.payload;
    })

    .addCase(logout.fulfilled, (state) => {
      state.authorizationStatus = AuthorizationStatus.NoAuth;
      state.userInfo = null;
    });
});

export default offersData;
