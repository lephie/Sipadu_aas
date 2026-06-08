'use client'

import { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const markerIcon = new L.icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

export default function LocationPicker({ onLocationPicked }){
    const [position, setPosition] = useState(null);
    const [loadingAddress, setLoadingAddress] = useState(false);

    const defaultCenter = [-6.2000, 106.8166];
    
    function MapClickHandler (){
        useMapEvents({
            async click(e){
                const {lat, lng} = e.latlng;
                setPosition([lat, lng]);
                setLoadingAddress(true);

                try{
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
                    )

                    const data = await response.json();
                    const cleanAddress = data.display_name || `Titik lokasi (${lat}, ${lng})`

                    onLocationPicked({
                        address: cleanAddress,
                        lat: lat.toFixed(6),
                        lng: lat.toFixed(6),
                    });

                }catch(err){
                    console.error('Gagal menentukan alamat: ', err);
                }finally{
                    setLoadingAddress(false);
                }
            },
        });
        return position === null ? null : <Marker position={position} icon={markerIcon} />;
    }
    return(

    <div className="w-full">
      {loadingAddress && (
        <p className="text-xs text-[#FF6B35] mb-1 animate-pulse font-medium">
          Memproses detail alamat...
        </p>
      )}
      <div className="h-64 w-full rounded-xl overflow-hidden border border-[#E0E0E0] shadow-inner z-0">
        <MapContainer 
          center={defaultCenter} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapClickHandler />
        </MapContainer>
      </div>
    </div>
  );
}