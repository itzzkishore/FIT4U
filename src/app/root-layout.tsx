import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "FIT4U AI Coach",
  description: "Your personalized AI fitness companion and trainer.",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export { default } from "./layout";
