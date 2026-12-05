import { createReducer } from '@reduxjs/toolkit';
import { changeCity, loadOffers } from './action';
import cities from '../mocks/cities';
import offers from '../mocks/offers';
import { City } from '../types/city';
import { Offer } from '../types/offer';

interface State {
  city: City;
  offers: Offer[];
}

const initialState: State = {
  city: cities[0],
  offers: offers.filter((offer) => offer.city.name === cities[0].name)
};

const offersData = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(loadOffers, (state, action) => {
      state.offers = action.payload;
    });
});

export default offersData;
