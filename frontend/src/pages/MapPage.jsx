import { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { useMemories } from '../hooks/useMemories.js';
import { useTimeline } from '../hooks/useTimeline.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Loader from '../components/common/Loader.jsx';

const pastelIcon = new L.DivIcon({
  className: '',
  html: `<div style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#f4c9d8,#e3d9f0);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(150,100,130,0.35);font-size:16px;">💗</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const MapPage = () => {
  const memoriesQuery = useMemories({ limit: 100 });
  const { data: timelineEvents } = useTimeline();

  const memories = useMemo(() => memoriesQuery.data?.pages.flatMap((p) => p.items) || [], [memoriesQuery.data]);

  const pins = useMemo(() => {
    const memoryPins = memories
      .filter((m) => m.location?.lat && m.location?.lng)
      .map((m) => ({ id: m._id, lat: m.location.lat, lng: m.location.lng, title: m.title, image: m.mediaUrl, date: m.date, type: 'memory' }));
    const timelinePins = (timelineEvents || [])
      .filter((t) => t.location?.lat && t.location?.lng)
      .map((t) => ({ id: t._id, lat: t.location.lat, lng: t.location.lng, title: t.title, image: t.images?.[0]?.url, date: t.date, type: 'timeline' }));
    return [...memoryPins, ...timelinePins];
  }, [memories, timelineEvents]);

  return (
    <div className="page-container">
      <PageHeader title="Our Map" subtitle="Every place that became part of our story" />
      {memoriesQuery.isLoading ? (
        <Loader />
      ) : (
        <div className="rounded-3xl overflow-hidden shadow-soft" style={{ height: '65vh' }}>
          <MapContainer center={[41.9028, 12.4964]} zoom={4} style={{ height: '100%', width: '100%' }} scrollWheelZoom>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />
            {pins.map((pin) => (
              <Marker key={`${pin.type}-${pin.id}`} position={[pin.lat, pin.lng]} icon={pastelIcon}>
                <Popup>
                  <div className="text-center">
                    {pin.image && <img src={pin.image} alt={pin.title} className="w-32 h-24 object-cover rounded-lg mx-auto mb-2" />}
                    <p className="font-semibold">{pin.title}</p>
                    <p className="text-xs text-gray-500 mb-2">{pin.date?.slice(0, 10)}</p>
                    {pin.type === 'timeline' && (
                      <Link to="/timeline" className="text-pink-500 text-xs underline">View on timeline</Link>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}
    </div>
  );
};

export default MapPage;
