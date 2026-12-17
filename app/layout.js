import './globals.css';

export const metadata = {
  title: 'ATS-இல் இணையுங்கள் · Join ATS – Ameeraga Tamil Sangam',
  description: 'Join Ameeraga Tamil Sangam (ATS) as a member or apply as a volunteer, and get your ATS card.',
  icons: { icon: '/img/favicon.png' },
};

export const viewport = { themeColor: '#2a0622', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="ta">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Catamaran:wght@700;800;900&family=Cinzel:wght@600;700&family=Noto+Sans+Tamil:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
