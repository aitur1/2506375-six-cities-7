import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/react';

import Map from './map';
import { City } from '../../types/city';
import { Offer } from '../../types/offer';

const mocks = vi.hoisted(() => {
  const mapInstance = {
    remove: vi.fn()
  };

  const tileLayerInstance = {
    addTo: vi.fn()
  };

  const layerGroupInstance = {
    addTo: vi.fn(),
    clearLayers: vi.fn()
  };

  const markerInstance = {
    addTo: vi.fn(),
    setIcon: vi.fn()
  };

  return {
    mapInstance,
    tileLayerInstance,
    layerGroupInstance,
    markerInstance,
    map: vi.fn(),
    tileLayer: vi.fn(),
    layerGroup: vi.fn(),
    marker: vi.fn<[number[], { icon: unknown }], typeof markerInstance>(),
    icon: vi.fn((options: unknown) => options)
  };
});

vi.mock('leaflet', () => ({
  map: mocks.map,
  tileLayer: mocks.tileLayer,
  layerGroup: mocks.layerGroup,
  marker: mocks.marker,
  icon: mocks.icon
}));

const mockCity: City = {
  name: 'Amsterdam',
  location: {
    latitude: 52.390955,
    longitude: 4.853096,
    zoom: 12
  }
};

const mockOffers: Offer[] = [
  {
    id: 'offer-1',
    title: 'Beautiful apartment',
    type: 'apartment',
    price: 120,
    previewImage: '/img/apartment.jpg',
    isPremium: false,
    isFavorite: false,
    rating: 4.5,
    city: mockCity,
    location: {
      latitude: 52.390955,
      longitude: 4.853096,
      zoom: 12
    }
  },
  {
    id: 'offer-2',
    title: 'Cozy hotel',
    type: 'hotel',
    price: 90,
    previewImage: '/img/hotel.jpg',
    isPremium: true,
    isFavorite: false,
    rating: 4,
    city: mockCity,
    location: {
      latitude: 52.360955,
      longitude: 4.853096,
      zoom: 12
    }
  }
];

describe('Map', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.map.mockReturnValue(mocks.mapInstance);
    mocks.tileLayer.mockReturnValue(mocks.tileLayerInstance);
    mocks.layerGroup.mockReturnValue(mocks.layerGroupInstance);
    mocks.marker.mockReturnValue(mocks.markerInstance);

    mocks.layerGroupInstance.addTo.mockReturnValue(
      mocks.layerGroupInstance
    );
  });

  it('should create map with city coordinates and zoom', () => {
    const { container } = render(
      <Map
        offers={[]}
        activeOffer={null}
        city={mockCity}
      />
    );

    expect(container.firstChild).toHaveStyle({
      width: '100%',
      height: '100%'
    });

    expect(mocks.map).toHaveBeenCalledWith(
      expect.any(HTMLDivElement),
      {
        center: [
          mockCity.location.latitude,
          mockCity.location.longitude
        ],
        zoom: mockCity.location.zoom
      }
    );

    expect(mocks.tileLayer).toHaveBeenCalled();
    expect(mocks.layerGroup).toHaveBeenCalled();
  });

  it('should create markers for all offers', () => {
    render(
      <Map
        offers={mockOffers}
        activeOffer={null}
        city={mockCity}
      />
    );

    expect(mocks.marker).toHaveBeenCalledTimes(2);

    expect(mocks.marker.mock.calls[0][0]).toEqual([
      mockOffers[0].location.latitude,
      mockOffers[0].location.longitude
    ]);

    expect(mocks.marker.mock.calls[1][0]).toEqual([
      mockOffers[1].location.latitude,
      mockOffers[1].location.longitude
    ]);

    expect(mocks.markerInstance.addTo).toHaveBeenCalledTimes(2);
  });

  it('should clear previous markers when offers change', () => {
    const { rerender } = render(
      <Map
        offers={mockOffers}
        activeOffer={null}
        city={mockCity}
      />
    );

    rerender(
      <Map
        offers={[]}
        activeOffer={null}
        city={mockCity}
      />
    );

    expect(mocks.layerGroupInstance.clearLayers).toHaveBeenCalled();
  });

  it('should remove map when component unmounts', () => {
    const { unmount } = render(
      <Map
        offers={mockOffers}
        activeOffer={null}
        city={mockCity}
      />
    );

    unmount();

    expect(mocks.mapInstance.remove).toHaveBeenCalled();
  });
});
