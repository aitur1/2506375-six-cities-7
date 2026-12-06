
import { createReducer } from '@reduxjs/toolkit';

import { fetchOffers } from './action';
import { Offer } from '../types/offer';

interface DataState {
  offers: Offer[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: DataState = {
  offers: [],
  status: 'idle'
};

const dataReducer = createReducer(initialState, (builder) => {
  builder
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

export default dataReducer;
