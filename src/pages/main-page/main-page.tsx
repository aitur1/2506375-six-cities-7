
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import OffersList from '../../components/offers-list/offers-list';
import Map from '../../components/map/map';
import CitiesList from '../../components/cities-list/cities-list';
import Spinner from '../../components/spinner/spinner';

import { Offer } from '../../types/offer';
import { City } from '../../types/city';

import cities from '../../mocks/cities';

import { changeCity, fetchOffers } from '../../store/action';
import { AppDispatch, RootState } from '../../store';

const MainPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const city = useSelector((state: RootState) => state.city);

  const allOffersFromStore = useSelector(
    (state: RootState) => state.offers
  );

  const status = useSelector(
    (state: RootState) => state.status
  );

  const [activeOffer, setActiveOffer] = useState<Offer | null>(null);

  useEffect(() => {
    dispatch(fetchOffers());
  }, [dispatch]);

  const offers = allOffersFromStore.filter(
    (offer) => offer.city.name === city.name
  );

  const handleCityClick = (selectedCity: City) => {
    dispatch(changeCity(selectedCity));
    setActiveOffer(null);
  };

  let offersContent;

  if (status === 'idle' || status === 'loading') {
    offersContent = <Spinner />;
  } else if (status === 'failed') {
    offersContent = (
      <div className="cities__no-places">
        <div className="cities__status-wrapper tabs__content">
          <b className="cities__status">
            Failed to load offers
          </b>
          <p className="cities__status-description">
            Please try again later
          </p>
        </div>
      </div>
    );
  } else if (offers.length > 0) {
    offersContent = (
      <div className="cities__places-list places__list tabs__content">
        <OffersList
          offers={offers}
          onActiveOfferChange={setActiveOffer}
        />
      </div>
    );
  } else {
    offersContent = (
      <div className="cities__no-places">
        <div className="cities__status-wrapper tabs__content">
          <b className="cities__status">
            No places to stay available
          </b>
          <p className="cities__status-description">
            We could not find any accommodation in {city.name}
          </p>
        </div>
      </div>
    );
  }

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
          <CitiesList
            cities={cities}
            selectedCity={city}
            onCityClick={handleCityClick}
          />
        </div>

        <div className="cities">
          <div className="cities__places-container container">
            <section className="cities__places places">
              {status === 'succeeded' && (
                <b className="places__found">
                  {offers.length} places to stay in {city.name}
                </b>
              )}

              {offersContent}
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
