import { memo, useCallback } from 'react';
import { Link } from 'react-router-dom';

import { Offer } from '../../types/offer';

interface OfferCardProps {
  offer: Offer;
  isFavoritePage?: boolean;
  isNearby?: boolean;
  onActiveOfferChange?: (offer: Offer | null) => void;
}

const OfferCard = ({
  offer,
  isFavoritePage = false,
  isNearby = false,
  onActiveOfferChange
}: OfferCardProps) => {
  const handleMouseEnter = useCallback(() => {
    onActiveOfferChange?.(offer);
  }, [offer, onActiveOfferChange]);

  const handleMouseLeave = useCallback(() => {
    onActiveOfferChange?.(null);
  }, [onActiveOfferChange]);

  let cardClassName = 'cities__card';
  let imageWrapperClassName = 'cities__image-wrapper';

  if (isFavoritePage) {
    cardClassName = 'favorites__card';
    imageWrapperClassName = 'favorites__image-wrapper';
  } else if (isNearby) {
    cardClassName = 'near-places__card';
    imageWrapperClassName = 'near-places__image-wrapper';
  }

  return (
    <article
      className={`${cardClassName} place-card`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}

      <div className={`${imageWrapperClassName} place-card__image-wrapper`}>
        <Link to={`/offer/${offer.id}`}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            width={isFavoritePage ? '150' : '260'}
            height={isFavoritePage ? '110' : '200'}
            alt={offer.title}
          />
        </Link>
      </div>

      <div className={`${isFavoritePage ? 'favorites__card-info' : ''} place-card__info`}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">
              €{offer.price}
            </b>
            <span className="place-card__price-text">
              &#47;&nbsp;night
            </span>
          </div>

          <button
            className="place-card__bookmark-button button"
            type="button"
          >
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use xlinkHref="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">To bookmarks</span>
          </button>
        </div>

        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: `${offer.rating * 20}%` }}></span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>

        <h2 className="place-card__name">
          <Link to={`/offer/${offer.id}`}>
            {offer.title}
          </Link>
        </h2>

        <p className="place-card__type">{offer.type}</p>
      </div>
    </article>
  );
};

export default memo(OfferCard);
