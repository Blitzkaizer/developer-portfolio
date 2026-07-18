import "./globals.css";

export const metadata = {
  title: "Gyden Group",
  description: "Premium Real Estate Ecosystem",
};

export default function RootLayout({ children }) {
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
