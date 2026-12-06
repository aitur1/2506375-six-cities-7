
import { createSelector } from '@reduxjs/toolkit';

import { RootState } from './index';

const selectOffers = (state: RootState) => state.data.offers;
const selectCity = (state: RootState) => state.app.city;

export const selectOffersByCity = createSelector(
  [selectOffers, selectCity],
  (offers, city) =>
    offers.filter((offer) => offer.city.name === city.name)
);
