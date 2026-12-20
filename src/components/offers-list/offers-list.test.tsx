import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import OffersList from './offers-list';
import { Offer } from '../../types/offer';

vi.mock('../offer-card/offer-card', () => ({
  default: ({
    offer,
    isFavoritePage,
    isNearby,
    onActiveOfferChange
  }: {
    offer: Offer;
    isFavoritePage?: boolean;
    isNearby?: boolean;
    onActiveOfferChange?: (offer: Offer | null) => void;
  }) => (
    <article
      data-testid="offer-card"
      data-favorite-page={String(isFavoritePage)}
      data-nearby={String(isNearby)}
    >
      <span>{offer.title}</span>
      <button
        type="button"
        onClick={() => onActiveOfferChange?.(offer)}
      >
        Activate
      </button>
    </article>
  )
}));

const mockOffers = [
  {
    id: 'offer-1',
    title: 'Beautiful apartment',
    type: 'apartment',
    price: 120,
    previewImage: '/img/offer-1.jpg',
    isPremium: false,
    isFavorite: false,
    rating: 4,
    city: { name: 'Paris', location: { latitude: 48.8566, longitude: 2.3522, zoom: 12 } },
    location: { latitude: 48.8566, longitude: 2.3522, zoom: 12 }
  },
  {
    id: 'offer-2',
    title: 'Cozy house',
    type: 'house',
    price: 180,
    previewImage: '/img/offer-2.jpg',
    isPremium: true,
    isFavorite: true,
    rating: 5,
    city: { name: 'Paris', location: { latitude: 48.8566, longitude: 2.3522, zoom: 12 } },
    location: { latitude: 48.8566, longitude: 2.3522, zoom: 12 }
  }
] as Offer[];

describe('OffersList', () => {
  it('should render all offers', () => {
    render(<OffersList offers={mockOffers} />);

    expect(screen.getAllByTestId('offer-card')).toHaveLength(2);
    expect(screen.getByText('Beautiful apartment')).toBeInTheDocument();
    expect(screen.getByText('Cozy house')).toBeInTheDocument();
  });

  it('should render nothing when offers list is empty', () => {
    const { container } = render(<OffersList offers={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('should pass isFavoritePage prop to offer cards', () => {
    render(<OffersList offers={mockOffers} isFavoritePage />);

    const cards = screen.getAllByTestId('offer-card');

    expect(cards[0]).toHaveAttribute('data-favorite-page', 'true');
    expect(cards[1]).toHaveAttribute('data-favorite-page', 'true');
  });

  it('should pass isNearby prop to offer cards', () => {
    render(<OffersList offers={mockOffers} isNearby />);

    const cards = screen.getAllByTestId('offer-card');

    expect(cards[0]).toHaveAttribute('data-nearby', 'true');
    expect(cards[1]).toHaveAttribute('data-nearby', 'true');
  });

  it('should pass onActiveOfferChange callback to offer cards', () => {
    const handleActiveOfferChange = vi.fn();

    render(
      <OffersList
        offers={mockOffers}
        onActiveOfferChange={handleActiveOfferChange}
      />
    );

    screen.getAllByRole('button', { name: 'Activate' })[0].click();

    expect(handleActiveOfferChange).toHaveBeenCalledWith(mockOffers[0]);
  });
});
