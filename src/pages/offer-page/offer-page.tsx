import { useEffect } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { MAX_NEARBY_OFFERS, MAX_OFFER_IMAGES, RATING_MULTIPLIER, FAVORITE_STATUS } from '../../const';

import CommentForm from '../../components/comment-form/comment-form';
import ReviewsList from '../../components/reviews-list/reviews-list';
import Map from '../../components/map/map';
import OffersList from '../../components/offers-list/offers-list';
import Spinner from '../../components/spinner/spinner';

import { RootState, AppDispatch } from '../../store';
import {
  fetchOffer,
  fetchNearbyOffers,
  fetchReviews,
  changeFavoriteStatus,
  logout
} from '../../store/action';
import { AuthorizationStatus } from '../../types/authorization-status';

const OfferPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const offer = useSelector((state: RootState) => state.data.offer);
  const offerStatus = useSelector((state: RootState) => state.data.offerStatus);
  const offerNotFound = useSelector((state: RootState) => state.data.offerNotFound);
  const nearbyOffers = useSelector((state: RootState) => state.data.nearbyOffers);
  const reviews = useSelector((state: RootState) => state.data.reviews);
  const reviewsStatus = useSelector((state: RootState) => state.data.reviewsStatus);

  const authorizationStatus = useSelector(
    (state: RootState) => state.user.authorizationStatus
  );

  const userInfo = useSelector(
    (state: RootState) => state.user.userInfo
  );

  const favoriteOffersCount = useSelector(
    (state: RootState) => state.data.favoriteOffers.length
  );

  useEffect(() => {
    if (id) {
      const offerRequest = dispatch(fetchOffer(id));
      const nearbyOffersRequest = dispatch(fetchNearbyOffers(id));
      const reviewsRequest = dispatch(fetchReviews(id));

      return () => {
        offerRequest.abort();
        nearbyOffersRequest.abort();
        reviewsRequest.abort();
      };
    }
  }, [dispatch, id]);

  const handleFavoriteButtonClick = () => {
    if (!offer) {
      return;
    }

    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate('/login');
      return;
    }

    dispatch(changeFavoriteStatus({
      offerId: offer.id,
      status: offer.isFavorite ? FAVORITE_STATUS.REMOVE : FAVORITE_STATUS.ADD
    }));
  };

  const handleLogout = () => {
    dispatch(logout());
  };

  if (offerNotFound) {
    return <Navigate to="/404" replace />;
  }

  if (offerStatus === 'idle' || offerStatus === 'loading') {
    return (
      <div className="page">
        <main className="page__main">
          <Spinner />
        </main>
      </div>
    );
  }

  if (offerStatus === 'failed' || !offer) {
    return (
      <div className="page">
        <main className="page__main">
          <div className="container">
            <h1>Failed to load offer</h1>
            <p>Please try again later.</p>
            <Link to="/">Return to the main page</Link>
          </div>
        </main>
      </div>
    );
  }

  const images = (offer.images?.length ? offer.images : [offer.previewImage]).slice(0, MAX_OFFER_IMAGES);
  const mapOffers = [offer, ...nearbyOffers.slice(0, MAX_NEARBY_OFFERS)];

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
                {authorizationStatus === AuthorizationStatus.Auth && userInfo && (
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
                        <span className="header__user-name">{userInfo.email}</span>
                        <span className="header__favorite-count">{favoriteOffersCount}</span>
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
                )}

                {authorizationStatus === AuthorizationStatus.NoAuth && (
                  <li className="header__nav-item">
                    <Link className="header__nav-link header__nav-link--profile header__login" to="/login">
                      Sign in
                    </Link>
                  </li>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </header>
      <main className="page__main page__main--offer">
        <div className="page__offer">
          <section className="offer">
            <div className="offer__gallery-container container">
              <div className="offer__gallery">
                {images.map((image) => (
                  <div className="offer__image-wrapper" key={image}>
                    <img
                      className="offer__image"
                      src={image}
                      alt={offer.title}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="offer__container container">
              <div className="offer__wrapper">
                {offer.isPremium && (
                  <div className="offer__mark">
                    <span>Premium</span>
                  </div>
                )}

                <div className="offer__name-wrapper">
                  <h1 className="offer__name">{offer.title}</h1>

                  <button
                    className={`offer__bookmark-button button${offer.isFavorite ? ' offer__bookmark-button--active' : ''}`}
                    type="button"
                    onClick={handleFavoriteButtonClick}
                  >
                    <svg className="offer__bookmark-icon" width="31" height="33">
                      <use xlinkHref="#icon-bookmark"></use>
                    </svg>
                    <span className="visually-hidden">
                      {offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}
                    </span>
                  </button>
                </div>

                <div className="offer__rating rating">
                  <div className="offer__stars rating__stars">
                    <span style={{ width: `${Math.round(offer.rating) * RATING_MULTIPLIER}%` }} />
                  </div>
                  <span className="offer__rating-value rating__value">
                    {offer.rating.toFixed(1)}
                  </span>
                </div>

                <ul className="offer__features">
                  <li className="offer__feature offer__feature--entire">
                    {offer.type}
                  </li>
                  {offer.bedrooms !== undefined && (
                    <li className="offer__feature offer__feature--bedrooms">
                      {offer.bedrooms} {offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                    </li>
                  )}
                  {offer.maxAdults !== undefined && (
                    <li className="offer__feature offer__feature--adults">
                      Max {offer.maxAdults} {offer.maxAdults === 1 ? 'adult' : 'adults'}
                    </li>
                  )}
                </ul>

                <p className="offer__price">
                  <b className="offer__price-value">{String.fromCharCode(8364)}{offer.price}</b>
                  <span className="offer__price-text"> / night</span>
                </p>

                {offer.goods && offer.goods.length > 0 && (
                  <section className="offer__inside">
                    <h2 className="offer__inside-title">What&apos;s inside</h2>
                    <ul className="offer__inside-list">
                      {offer.goods.map((good) => (
                        <li className="offer__inside-item" key={good}>
                          {good}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {offer.host && (
                  <div className="offer__host">
                    <h2 className="offer__host-title">Meet the host</h2>
                    <div className="offer__host-user user">
                      <div className={`offer__avatar-wrapper user__avatar-wrapper${offer.host.isPro ? ' offer__avatar-wrapper--pro' : ''}`}>
                        <img
                          className="offer__avatar user__avatar"
                          src={offer.host.avatarUrl}
                          alt={offer.host.name}
                          width="74"
                          height="74"
                        />
                      </div>
                      <span className="offer__user-name">
                        {offer.host.name}
                      </span>
                      {offer.host.isPro && (
                        <span className="offer__user-status">
                          Pro
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {offer.description && (
                  <div className="offer__description">
                    <p className="offer__text">{offer.description}</p>
                  </div>
                )}
              </div>

              <section className="offer__reviews reviews">
                <h2 className="reviews__title">
                  Reviews
                  <span className="reviews__amount">
                    {' '}({reviews.length})
                  </span>
                </h2>

                {reviewsStatus === 'loading' ? (
                  <Spinner />
                ) : (
                  <ReviewsList reviews={reviews} />
                )}

                {authorizationStatus === AuthorizationStatus.Auth && (
                  <CommentForm offerId={offer.id} />
                )}
              </section>
            </div>

            <div className="offer__map map">
              <Map
                offers={mapOffers}
                activeOffer={offer}
                city={offer.city}
              />
            </div>
          </section>
        </div>

        {nearbyOffers.length > 0 && (
          <section className="near-places places">
            <div className="near-places__container container">
              <h2 className="near-places__title">
                Other places in the neighbourhood
              </h2>

              <div className="near-places__list places__list">
                <OffersList
                  offers={nearbyOffers.slice(0, MAX_NEARBY_OFFERS)}
                  isNearby
                />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default OfferPage;
