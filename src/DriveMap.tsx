import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const TOKYO_STATION: [number, number] = [35.681236, 139.767125];

export default function DriveMap() {
  return (
    <div className="live-map">
      <MapContainer
        center={TOKYO_STATION}
        zoom={13}
        minZoom={5}
        maxZoom={18}
        scrollWheelZoom={false}
        zoomControl={true}
        className="leaflet-map"
      >
        <TileLayer
          attribution='<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">地理院タイル</a>'
          url="https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png"
          maxZoom={18}
        />
        <CircleMarker
          center={TOKYO_STATION}
          radius={9}
          pathOptions={{ color: "#d8edf8", weight: 3, fillColor: "#4e91b5", fillOpacity: 1 }}
        >
          <Popup>DRIVEON 全国一周ルートの出発地点<br />東京駅</Popup>
        </CircleMarker>
      </MapContainer>
      <div className="map-overlay-label">START POINT · TOKYO STATION</div>
    </div>
  );
}
