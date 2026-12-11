import type { Metadata } from 'next';
import LandingPage from '@/components/landing/LandingPage';

export const metadata: Metadata = {
  title: {
    absolute: "Rec'd Club — Movie Recommendations with Verdicts",
  },
  description:
    "Log movies and shows, send recommendations to friends, collect verdicts, and build your Taste Score. Discover Rec'd Club and its Chrome extension.",
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "Rec'd Club — Movie Recommendations with Verdicts",
    description:
      "Log movies and shows, send recommendations to friends, collect verdicts, and build your Taste Score. Discover Rec'd Club and its Chrome extension.",
    url: 'https://recdclub.in/',
    siteName: "Rec'd Club",
    type: 'website',
    images: [
      {
        url: '/desktop_mockup.png',
        width: 1200,
        height: 630,
        alt: "Rec'd Club — Every movie rec gets a verdict.",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Rec'd Club — Movie Recommendations with Verdicts",
    description:
      "Log movies and shows, send recommendations to friends, collect verdicts, and build your Taste Score.",
    images: ['/desktop_mockup.png'],
  },
};

export default function HomePage() {
  return <LandingPage />;
}
