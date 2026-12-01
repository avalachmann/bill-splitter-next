import "./globals.css";
import Header from "../components/Header";

export const metadata = {
  title: "Bill Splitter",
  description: "Split a bill between friends, item by item.",
};

// Runs before the page paints so there's no flash of the wrong theme.
// Uses the saved choice if there is one, otherwise the device setting.
const themeScript = `
try {
  var t = localStorage.getItem("theme");
  if (t !== "light" && t !== "dark") {
    t = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.dataset.theme = t;
} catch (e) {}
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        {children}
      </body>
    </html>
  );
}
