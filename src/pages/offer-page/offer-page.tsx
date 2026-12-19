import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import CommentForm from '../../components/comment-form/comment-form';
import ReviewsList from '../../components/reviews-list/reviews-list';
import Map from '../../components/map/map';
import OffersList from '../../components/offers-list/offers-list';

import { Offer } from '../../types/offer';
import reviews from '../../mocks/reviews';
import Spinner from '../../components/spinner/spinner';

interface OfferPageProps {
  offers: Offer[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const OfferPage = ({ offers, status }: OfferPageProps) => {
  const { id } = useParams();
  const [activeOffer, setActiveOffer] = useState<Offer | null>(null);

  const offer = offers.find((item) => item.id === id);

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="page">
        <main className="page__main">
          <Spinner />
        </main>
      </div>
    );
  }

  if (!offer) {
    return (
      <div className="page">
        <main className="page__main">
          <div className="container">
            <h1>Offer not found</h1>
            <Link to="/">Back to main page</Link>
          </div>
        </main>
      </div>
    );
  }

  const nearbyOffers = offers
    .filter((item) =>
      item.id !== offer.id &&
      item.city.name === offer.city.name
    )
    .slice(0, 3);

  return (
    <div className="page">
      <main className="page__main page__main--offer">
        <div className="page__offer">
          <section className="offer">
            <div className="offer__container container">
              <h1 className="offer__name">{offer.title}</h1>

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

                <ReviewsList reviews={reviews} />

                <CommentForm />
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
