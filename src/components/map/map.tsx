import { memo, useEffect, useRef } from 'react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { Offer } from '../../types/offer';
import { City } from '../../types/city';

interface MapProps {
  offers: Offer[];
  activeOffer: Offer | null;
  city: City;
}

const DEFAULT_ICON = L.icon({
  iconUrl: '/img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39]
});

const ACTIVE_ICON = L.icon({
  iconUrl: '/img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13, 39]
});

const Map = ({ offers, activeOffer, city }: MapProps) => {
  const mapElementRef = useRef<HTMLDivElement | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<globalThis.Map<string, L.Marker>>(
    new globalThis.Map<string, L.Marker>()
  );

  useEffect(() => {
    const markers = markersRef.current;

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
      markers.clear();
    };
  }, [city]);

  useEffect(() => {
    const markerLayer = markerLayerRef.current;

    if (!markerLayer) {
      return;
    }

    markerLayer.clearLayers();
    markersRef.current.clear();

    offers.forEach((offer) => {
      const marker = L.marker(
        [
          offer.location.latitude,
          offer.location.longitude
        ],
        {
          icon: DEFAULT_ICON
        }
      );

      marker.addTo(markerLayer);
      markersRef.current.set(offer.id, marker);
    });
  }, [offers]);

  useEffect(() => {
    markersRef.current.forEach((marker, offerId) => {
      marker.setIcon(
        activeOffer?.id === offerId ? ACTIVE_ICON : DEFAULT_ICON
      );
    });
  }, [activeOffer, offers]);

  return (
    <div
      ref={mapElementRef}
      style={{ width: '100%', height: '100%' }}
    />
  );
};

const MemoizedMap = memo(Map);

export default MemoizedMap;
