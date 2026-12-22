import { memo } from 'react';

import OfferCard from '../offer-card/offer-card';
import { Offer } from '../../types/offer';

interface OffersListProps {
  offers: Offer[];
  isFavoritePage?: boolean;
  isNearby?: boolean;
  onActiveOfferChange?: (offer: Offer | null) => void;
}

const OffersList = ({
  offers,
  isFavoritePage = false,
  isNearby = false,
  onActiveOfferChange
}: OffersListProps) => (
  <>
    {offers.map((offer) => (
      <OfferCard
        key={offer.id}
        offer={offer}
        isFavoritePage={isFavoritePage}
        isNearby={isNearby}
        onActiveOfferChange={onActiveOfferChange}
      />
    ))}
  </>
);

const MemoizedOffersList = memo(OffersList);

export default MemoizedOffersList;
