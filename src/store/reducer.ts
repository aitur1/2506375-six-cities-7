import { createReducer } from '@reduxjs/toolkit';

import { changeCity, fetchOffers } from './action';
import cities from '../mocks/cities';
import { City } from '../types/city';
import { Offer } from '../types/offer';

interface State {
  city: City;
  offers: Offer[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: State = {
  city: cities[0],
  offers: [],
  status: 'idle'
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
    });
});

export default offersData;
