import { Inter } from "next/font/google";

/* Inter, variable in weight and optical size. With font-optical-sizing auto (ds/styles.css), headings above
   32px draw in Inter's display cut. The only family in the system. */
export const inter = Inter({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-ds-inter",
  display: "swap",
});
