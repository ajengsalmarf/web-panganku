import { googleMapsLink } from '../lib/order';

/**
 * Peta Google Maps asli lewat embed resmi Google (tanpa API key).
 * `query` bisa berupa nama wilayah atau alamat lengkap; Google yang
 * menentukan lokasinya, jadi tidak ada koordinat karangan di aplikasi.
 */
export function GoogleMap({
  query,
  title,
  height = 300,
  zoom = 13,
}: {
  query: string;
  title: string;
  height?: number;
  zoom?: number;
}) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&hl=id&output=embed`;
  return (
    <div className="gmap" style={{ height }}>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        className="gmap-link"
        href={googleMapsLink(query)}
        target="_blank"
        rel="noreferrer"
      >
        Buka di Google Maps
      </a>
    </div>
  );
}
