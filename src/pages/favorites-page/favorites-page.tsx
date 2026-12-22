import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import OffersList from '../../components/offers-list/offers-list';
import Spinner from '../../components/spinner/spinner';

import { RootState, AppDispatch } from '../../store';
import { logout, fetchFavoriteOffers } from '../../store/action';
import { useEffect } from 'react';

import FavoritesEmptyPage from '../favorites-empty-page/favorites-empty-page';

const FavoritesPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const favoriteOffers = useSelector(
    (state: RootState) => state.data.favoriteOffers
  );

  const favoriteOffersStatus = useSelector(
    (state: RootState) => state.data.favoriteOffersStatus
  );

  const userInfo = useSelector(
    (state: RootState) => state.user.userInfo
  );

  const groupedOffers = favoriteOffers.reduce<Record<string, typeof favoriteOffers>>(
    (groups, offer) => {
      const cityName = offer.city.name;

      if (!groups[cityName]) {
        groups[cityName] = [];
      }

      groups[cityName].push(offer);

      return groups;
    },
    {}
  );

  const handleLogout = () => {
    dispatch(logout());
  };

  useEffect(() => {
    dispatch(fetchFavoriteOffers());
  }, [dispatch]);

  if (favoriteOffersStatus === 'succeeded' && favoriteOffers.length === 0) {
    return <FavoritesEmptyPage />;
  }

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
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
                <li className="header__nav-item">
                  <Link className="header__nav-link header__nav-link--profile" to="/favorites">
                    <div className="header__avatar-wrapper user__avatar-wrapper">
                      {userInfo?.avatarUrl && (
                        <img
                          className="user__avatar"
                          src={userInfo.avatarUrl}
                          alt="User avatar"
                          width="20"
                          height="20"
                        />
                      )}
                    </div>
                    <span className="header__user-name">
                      {userInfo?.email}
                    </span>
                    <span className="header__favorite-count">
                      {favoriteOffers.length}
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
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className="favorites">
            <h1 className="favorites__title">Saved listing</h1>

            {favoriteOffersStatus === 'loading' ? (
              <Spinner />
            ) : (
              <ul className="favorites__list">
                {Object.entries(groupedOffers).map(([cityName, offers]) => (
                  <li
                    className="favorites__locations-items"
                    key={cityName}
                  >
                    <div className="favorites__locations locations locations--current">
                      <div className="locations__item">
                        <Link className="locations__item-link" to="/">
                          <span>{cityName}</span>
                        </Link>
                      </div>
                    </div>

                    <div className="favorites__places">
                      <OffersList
                        offers={offers}
                        isFavoritePage
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>

      <footer className="footer container">
        <Link className="footer__logo-link" to="/">
          <img
            className="footer__logo"
            src="/img/logo.svg"
            alt="6 cities logo"
            width="64"
            height="33"
          />
        </Link>
      </footer>
    </div>
  );
};

export default FavoritesPage;
