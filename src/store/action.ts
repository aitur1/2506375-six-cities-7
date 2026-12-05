import { createAction } from '@reduxjs/toolkit';
import { City } from '../types/city';
import { Offer } from '../types/offer';

export const changeCity = createAction<City>('changeCity');
export const loadOffers = createAction<Offer[]>('loadOffers');
