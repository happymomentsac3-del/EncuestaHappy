import './globals.css';

export const metadata = {
  title: 'Happy Moments — Encuesta de satisfacción',
  description: 'Cuéntanos cómo estuvo tu evento con Happy Moments',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-paper text-ink">{children}</body>
    </html>
  );
}
