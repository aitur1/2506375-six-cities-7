import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import OffersList from '../../components/offers-list/offers-list';
import Map from '../../components/map/map';

import { Offer } from '../../types/offer';
import { City } from '../../types/city';

import cities from '../../mocks/cities';
import allOffers from '../../mocks/offers';

import { changeCity, loadOffers } from '../../store/action';
import { AppDispatch, RootState } from '../../store';

const MainPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const city = useSelector((state: RootState) => state.city);
  const offers = useSelector((state: RootState) => state.offers);

  const [activeOffer, setActiveOffer] = useState<Offer | null>(null);

  const handleCityClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    selectedCity: City
  ) => {
    event.preventDefault();

    dispatch(changeCity(selectedCity));

    const filteredOffers = allOffers.filter(
      (offer) => offer.city.name === selectedCity.name
    );

    dispatch(loadOffers(filteredOffers));
    setActiveOffer(null);
  };

  return (
    <div className="page page--gray page--main">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <a className="header__logo-link header__logo-link--active" href="#">
                <img
                  className="header__logo"
                  src="/img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="page__main page__main--index">
        <h1 className="visually-hidden">Cities</h1>

        <div className="tabs">
          <section className="locations container">
            <ul className="locations__list tabs__list">
              {cities.map((item) => (
                <li className="locations__item" key={item.name}>
                  <a
                    className={`locations__item-link tabs__item ${item.name === city.name ? 'tabs__item--active' : ''
                    }`}
                    href="#"
                    onClick={(event) => handleCityClick(event, item)}
                  >
                    <span>{item.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="cities">
          <div className="cities__places-container container">
            <section className="cities__places places">
              <b className="places__found">
                {offers.length} places to stay in {city.name}
              </b>

              {offers.length > 0 ? (
                <div className="cities__places-list places__list tabs__content">
                  <OffersList
                    offers={offers}
                    onActiveOfferChange={setActiveOffer}
                  />
                </div>
              ) : (
                <div className="cities__no-places">
                  <div className="cities__status-wrapper tabs__content">
                    <b className="cities__status">No places to stay available</b>
                    <p className="cities__status-description">
                      We could not find any accommodation in {city.name}
                    </p>
                  </div>
                </div>
              )}
            </section>

            <div className="cities__right-section">
              <section className="cities__map map">
                <Map
                  offers={offers}
                  activeOffer={activeOffer}
                  city={city}
                />
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MainPage;
