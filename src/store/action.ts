import { createAction, createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosInstance } from 'axios';

import { City } from '../types/city';
import { Offer } from '../types/offer';

export const changeCity = createAction<City>('changeCity');

export const fetchOffers = createAsyncThunk<
  Offer[],
  void,
  {
    extra: AxiosInstance;
    state: {
      status: 'idle' | 'loading' | 'succeeded' | 'failed';
    };
  }
>(
  'data/fetchOffers',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>('/offers');

    return data;
  },
  {
    condition: (_arg, { getState }) =>
      getState().status === 'idle'
  }
);
