import "./globals.css";

export const metadata = {
  title: "Campus Notifications",
  description: "Affordmed Campus Notification Microservice",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
