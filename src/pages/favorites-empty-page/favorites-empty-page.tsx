import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { RootState, AppDispatch } from '../../store';
import { logout } from '../../store/action';

const FavoritesEmptyPage = () => {
  const dispatch = useDispatch<AppDispatch>();

  const userInfo = useSelector(
    (state: RootState) => state.user.userInfo
  );

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="page page--favorites-empty">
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
                    <span className="header__favorite-count">0</span>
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

      <main className="page__main page__main--favorites page__main--favorites-empty">
        <div className="page__favorites-container container">
          <section className="favorites favorites--empty">
            <h1 className="visually-hidden">Favorites (empty)</h1>

            <div className="favorites__status-wrapper">
              <b className="favorites__status">Nothing yet saved.</b>
              <p className="favorites__status-description">
                Save properties to narrow down search or plan your future trips.
              </p>
            </div>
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

export default FavoritesEmptyPage;
