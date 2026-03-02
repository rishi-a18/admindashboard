import { MapContainer, TileLayer, Marker, Popup, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Loader } from 'lucide-react';
import L from 'leaflet';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const STATUS_COLORS = {
    pending: 'red',
    in_progress: 'yellow',
    resolved: 'green'
};

// Custom colored icons could be implemented here using DivIcon or different images.
// For now using default blue, can be improved.

const MapComponent = ({ incidents, onMarkerClick }) => {
    const position = [18.1135, 83.3956]; // JNTU Gurajada

    return (
        <MapContainer center={position} zoom={16} scrollWheelZoom={true} className="h-full w-full rounded-lg shadow-md">
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {incidents.map((incident) => (
                <Marker
                    key={incident.id}
                    position={[incident.latitude, incident.longitude]}
                    eventHandlers={{
                        click: () => onMarkerClick(incident),
                    }}
                >
                    <Tooltip direction="top" offset={[0, -40]} opacity={1}>
                        <div className="font-bold">{incident.title}</div>
                        <div className="text-[10px] text-gray-500 line-clamp-1">{incident.description}</div>
                    </Tooltip>
                    <Popup className="custom-popup">
                        <div className="p-1">
                            <h3 className="font-bold text-sm mb-1">{incident.title}</h3>
                            <p className="text-xs text-gray-600 mb-2 line-clamp-3">{incident.description}</p>
                            <div className="flex justify-between items-center text-[10px]">
                                <span className={`px-2 py-0.5 rounded-full ${getStatusColor(incident.status)}`}>
                                    {incident.status}
                                </span>
                                <span className="text-gray-400">
                                    {new Date(incident.reported_at).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
};

const getStatusColor = (status) => {
    switch (status) {
        case 'pending': return 'bg-red-100 text-red-800';
        case 'in_progress': return 'bg-yellow-100 text-yellow-800';
        case 'resolved': return 'bg-green-100 text-green-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

export default MapComponent;
