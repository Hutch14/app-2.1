import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// إصلاح مشكلة اختفاء الأيقونات الشهيرة في Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface MapViewProps {
  center: [number, number];
  zoom: number;
  markers?: { position: [number, number]; type: string; label: string }[];
  className?: string;
}

export default function MapView({ center, zoom, markers, className }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // 1. إنشاء الخريطة مرة واحدة فقط
    if (!mapInstance.current) {
      mapInstance.current = L.map(mapRef.current).setView(center, zoom);
      
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap',
      }).addTo(mapInstance.current);
    }

    // 2. مسح الدبابيس القديمة عشان لو الطيارين اتحركوا
    mapInstance.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        mapInstance.current?.removeLayer(layer);
      }
    });

    // 3. رسم الدبابيس الجديدة
    if (markers) {
      markers.forEach((marker) => {
        L.marker(marker.position)
          .addTo(mapInstance.current!)
          .bindPopup(marker.label); // الاسم اللي بيظهر لما تدوس على الدبوس
      });
    }

    // 4. تنظيف الخريطة لو المكون اتمسح من الشاشة
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [center, zoom, markers]);

  return (
    <div 
      className={className} 
      ref={mapRef} 
      style={{ height: "100%", width: "100%", zIndex: 0 }} 
    />
  );
}