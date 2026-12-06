
import { createReducer } from '@reduxjs/toolkit';

import { changeCity } from './action';
import cities from '../mocks/cities';

interface AppState {
  city: typeof cities[number];
}

const initialState: AppState = {
  city: cities[0]
};

const appReducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    });
});

export default appReducer;
