import { createAction, createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosInstance } from 'axios';

import { City } from '../types/city';
import { Offer } from '../types/offer';
import { AuthData, AuthInfo } from '../types/auth-info';

const AUTH_TOKEN_KEY = 'six-cities-token';

export const changeCity = createAction<City>('changeCity');

export const fetchOffers = createAsyncThunk<
  Offer[],
  void,
  {
    extra: AxiosInstance;
    state: {
      data: {
        status: 'idle' | 'loading' | 'succeeded' | 'failed';
      };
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
      getState().data.status === 'idle'
  }
);

export const checkAuth = createAsyncThunk<
  AuthInfo,
  void,
  {
    extra: AxiosInstance;
  }
>(
  'user/checkAuth',
  async (_arg, { extra: api }) => {
    try {
      const { data } = await api.get<AuthInfo>('/login');

      return data;
    } catch (error) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      throw error;
    }
  }
);

export const login = createAsyncThunk<
  AuthInfo,
  AuthData,
  {
    extra: AxiosInstance;
  }
>(
  'user/login',
  async (authData, { extra: api }) => {
    const { data } = await api.post<AuthInfo>('/login', authData);

    localStorage.setItem(AUTH_TOKEN_KEY, data.token);

    return data;
  }
);

export const logout = createAsyncThunk<
  void,
  void,
  {
    extra: AxiosInstance;
  }
>(
  'user/logout',
  async (_arg, { extra: api }) => {
    await api.delete('/logout');
    localStorage.removeItem(AUTH_TOKEN_KEY);
  }
);
