import { createAction, createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosInstance } from 'axios';

import { City } from '../types/city';
import { Offer } from '../types/offer';
import { AuthData, AuthInfo } from '../types/auth-info';
import { Review, ReviewSendingData } from '../types/review';
import { ApiResponse } from '../types/api-response';
import { RequestStatus } from '../types/request-status';
import { FAVORITE_STATUS } from '../const';

const AUTH_TOKEN_KEY = 'six-cities-token';

export const changeCity = createAction<City>('app/changeCity');

export const fetchOffers = createAsyncThunk<
  Offer[],
  void,
  {
    extra: AxiosInstance;
    state: {
      data: {
        status: RequestStatus;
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

export const fetchFavoriteOffers = createAsyncThunk<
  Offer[],
  void,
  {
    extra: AxiosInstance;
  }
>(
  'data/fetchFavoriteOffers',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>('/favorite');

    return data;
  }
);

export const changeFavoriteStatus = createAsyncThunk<
  Offer,
  {
    offerId: string;
    status: typeof FAVORITE_STATUS[keyof typeof FAVORITE_STATUS];
  },
  {
    extra: AxiosInstance;
  }
>(
  'data/changeFavoriteStatus',
  async ({ offerId, status }, { extra: api }) => {
    const { data } = await api.post<Offer>(
      `/favorite/${offerId}/${status}`
    );

    return data;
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

export const fetchOffer = createAsyncThunk<
  Offer,
  string,
  {
    extra: AxiosInstance;
  }
>(
  'data/fetchOffer',
  async (offerId, { extra: api, signal }) => {
    const { data } = await api.get<Offer>(`/offers/${offerId}`, {
      signal
    });

    return data;
  }
);

export const fetchNearbyOffers = createAsyncThunk<
  Offer[],
  string,
  {
    extra: AxiosInstance;
  }
>(
  'data/fetchNearbyOffers',
  async (offerId, { extra: api, signal }) => {
    const { data } = await api.get<Offer[] | ApiResponse<Offer[]>>(
      `/offers/${offerId}/nearby`,
      { signal }
    );

    return Array.isArray(data) ? data : data.value ?? [];
  }
);

export const fetchReviews = createAsyncThunk<
  Review[],
  string,
  {
    extra: AxiosInstance;
  }
>(
  'data/fetchReviews',
  async (offerId, { extra: api, signal }) => {
    const { data } = await api.get<Review[] | ApiResponse<Review[]>>(
      `/comments/${offerId}`,
      { signal }
    );

    return Array.isArray(data) ? data : data.value ?? [];
  }
);

export const sendReview = createAsyncThunk<
  Review,
  ReviewSendingData,
  {
    extra: AxiosInstance;
  }
>(
  'data/sendReview',
  async ({ offerId, comment, rating }, { extra: api }) => {
    const { data } = await api.post<Review>(
      `/comments/${offerId}`,
      { comment, rating }
    );

    return data;
  }
);
