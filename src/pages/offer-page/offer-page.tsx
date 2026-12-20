
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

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
  changeFavoriteStatus
} from '../../store/action';
import { AuthorizationStatus } from '../../types/authorization-status';
import { Offer } from '../../types/offer';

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

  const [activeOffer, setActiveOffer] = useState<Offer | null>(null);

  useEffect(() => {
    if (id) {
      dispatch(fetchOffer(id));
      dispatch(fetchNearbyOffers(id));
      dispatch(fetchReviews(id));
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
      status: offer.isFavorite ? 0 : 1
    }));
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
            <h1>Не удалось загрузить предложение</h1>
            <Link to="/">Вернуться на главную</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <main className="page__main page__main--offer">
        <div className="page__offer">
          <section className="offer">
            <div className="offer__container container">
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

              <p className="offer__price">
                <b>{String.fromCharCode(8364)}{offer.price}</b> / night
              </p>

              <p className="offer__type">{offer.type}</p>

              {offer.description && (
                <p className="offer__text">
                  {offer.description}
                </p>
              )}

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
                offers={nearbyOffers}
                activeOffer={activeOffer}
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
                  offers={nearbyOffers}
                  isNearby
                  onActiveOfferChange={setActiveOffer}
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
