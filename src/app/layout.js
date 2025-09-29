import './globals.css';

export const metadata = {
  title: 'Cyber Slots',
  description: 'Futuristic encrypted blockchain slot machine powered by SKALE BITE technology',
  keywords: 'blockchain, slots, cyber, SKALE, encryption, gaming, crypto, web3',
  viewport: 'width=device-width, initial-scale=1',
  icons: {
    icon: '/favicon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.png" type="image/png" />
        <link rel="shortcut icon" href="/favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/favicon.png" />
      </head>
      <body suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  );
}