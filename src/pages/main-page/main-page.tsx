import { Link } from 'react-router-dom';
import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import OffersList from '../../components/offers-list/offers-list';
import Map from '../../components/map/map';
import CitiesList from '../../components/cities-list/cities-list';
import Spinner from '../../components/spinner/spinner';

import { Offer } from '../../types/offer';
import { City } from '../../types/city';
import { AuthorizationStatus } from '../../types/authorization-status';

import cities from '../../mocks/cities';

import { changeCity, logout } from '../../store/action';
import { AppDispatch, RootState } from '../../store';

import { selectOffersByCity } from '../../store/selectors';
import Sorting, { SortType } from '../../components/sorting/sorting';

import MainEmptyPage from '../main-empty-page/main-empty-page';

const MainPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const city = useSelector((state: RootState) => state.app.city);

  const status = useSelector(
    (state: RootState) => state.data.status
  );

  const authorizationStatus = useSelector(
    (state: RootState) => state.user.authorizationStatus
  );

  const userInfo = useSelector(
    (state: RootState) => state.user.userInfo
  );

  const favoriteOffersCount = useSelector(
    (state: RootState) => state.data.favoriteOffers.length
  );

  const [activeOffer, setActiveOffer] = useState<Offer | null>(null);

  const offers = useSelector(selectOffersByCity);

  const [currentSort, setCurrentSort] = useState<SortType>('Popular');

  const sortedOffers = useMemo(() => {
    const offersToSort = [...offers];

    switch (currentSort) {
      case 'Price: low to high':
        return offersToSort.sort((a, b) => a.price - b.price);

      case 'Price: high to low':
        return offersToSort.sort((a, b) => b.price - a.price);

      case 'Top rated first':
        return offersToSort.sort((a, b) => b.rating - a.rating);

      case 'Popular':
      default:
        return offersToSort;
    }
  }, [offers, currentSort]);

  const handleCityClick = useCallback((selectedCity: City) => {
    dispatch(changeCity(selectedCity));
    setActiveOffer(null);
  }, [dispatch]);

  const handleLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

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
          offers={sortedOffers}
          onActiveOfferChange={setActiveOffer}
        />
      </div>
    );
  }

  let userNavigation;

  if (
    authorizationStatus === AuthorizationStatus.Auth &&
    userInfo
  ) {
    userNavigation = (
      <>
        <li className="header__nav-item">
          <Link className="header__nav-link header__nav-link--profile" to="/favorites">
            <div className="header__avatar-wrapper user__avatar-wrapper">
              <img
                className="user__avatar"
                src={userInfo.avatarUrl}
                alt="User avatar"
                width="20"
                height="20"
              />
            </div>
            <span className="header__user-name">
              {userInfo.email}
            </span>
            <span className="header__favorite-count">
              {favoriteOffersCount}
            </span>
          </Link>
        </li>

        <li className="header__nav-item">
          <button
            className="header__nav-link header__signout button"
            type="button"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </li>
      </>
    );
  } else if (authorizationStatus === AuthorizationStatus.NoAuth) {
    userNavigation = (
      <li className="header__nav-item">
        <Link className="header__nav-link header__nav-link--profile header__login" to="/login">
          Sign in
        </Link>
      </li>
    );
  }

  return (
    <div className={`page page--gray page--main${status === 'succeeded' && offers.length === 0 ? ' page--main-empty' : ''}`}>
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link
                className="header__logo-link header__logo-link--active"
                to="/"
              >
                <img
                  className="header__logo"
                  src="/img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </Link>
            </div>

            <nav className="header__nav">
              <ul className="header__nav-list">
                {userNavigation}
              </ul>
            </nav>
          </div>
        </div>
      </header>
      <main className={`page__main page__main--index${status === 'succeeded' && offers.length === 0 ? ' page__main--index-empty' : ''}`}>
        <h1 className="visually-hidden">Cities</h1>

        <div className="tabs">
          <CitiesList
            cities={cities}
            selectedCity={city}
            onCityClick={handleCityClick}
          />
        </div>

        <div className="cities">
          {status === 'succeeded' && offers.length === 0 ? (
            <MainEmptyPage cityName={city.name} />
          ) : (
            <div className="cities__places-container container">
              <section className="cities__places places">
                {status === 'succeeded' && (
                  <b className="places__found">
                    {offers.length} {offers.length === 1 ? 'place' : 'places'} to stay in {city.name}
                  </b>
                )}

                {status === 'succeeded' && offers.length > 0 && (
                  <Sorting
                    currentSort={currentSort}
                    onSortChange={setCurrentSort}
                  />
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
          )}
        </div>
      </main>
    </div>
  );
};

export default MainPage;
