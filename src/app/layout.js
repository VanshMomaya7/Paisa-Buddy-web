import "./globals.css";
import ClientWrapper from "./ClientWrapper";

export const metadata = {
  title: "Paisa Buddy",
  description: "AI-powered financial assistant for gig workers",
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAFAF7] text-[#1E3A2F] font-sans selection:bg-[#CFE3D8]">
        <ClientWrapper>
          {children}
        </ClientWrapper>
      </body>
    </html>
  );
}
