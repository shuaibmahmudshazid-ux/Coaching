import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sakib's Physicsphere",
    short_name: 'Physicsphere',
    description:
      "Concept-first Physics academic coaching platform in Bangladesh for Class 7–10, SSC, HSC, Model Tests, and University Admission.",
    start_url: '/',
    display: 'standalone',
    background_color: '#101D3A',
    theme_color: '#101D3A',
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
