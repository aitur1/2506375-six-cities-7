import { useEffect, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { Offer } from '../../types/offer';
import { City } from '../../types/city';

interface MapProps {
  offers: Offer[];
  activeOffer: Offer | null;
  city: City;
}

const defaultIcon = L.icon({
  iconUrl: '/img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39]
});

const activeIcon = L.icon({
  iconUrl: '/img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39]
});

const Map = ({ offers, activeOffer, city }: MapProps) => {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapElementRef.current) {
      return;
    }

    const map = L.map(mapElementRef.current, {
      center: [
        city.location.latitude,
        city.location.longitude
      ],
      zoom: city.location.zoom
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    markerLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      markerLayerRef.current = null;
    };
  }, [city]);

  useEffect(() => {
    if (!markerLayerRef.current) {
      return;
    }

    markerLayerRef.current.clearLayers();

    offers.forEach((offer) => {
      const isActive = activeOffer?.id === offer.id;

      L.marker(
        [
          offer.location.latitude,
          offer.location.longitude
        ],
        {
          icon: isActive ? activeIcon : defaultIcon
        }
      ).addTo(markerLayerRef.current as L.LayerGroup);
    });
  }, [offers, activeOffer]);

  return (
    <div
      ref={mapElementRef}
      style={{ width: '100%', height: '100%' }}
    />
  );
};

export default Map;
