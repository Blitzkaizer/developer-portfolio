import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export async function generateStaticParams() {
  return [{ lng: "en" }, { lng: "zh" }];
}

export default function LocaleLayout({ children, params: { lng } }) {
  return (
    <div lang={lng} className="flex flex-col min-h-screen">
      <Navbar lng={lng} />
      <main className="flex-grow">{children}</main>
      <Footer lng={lng} />
    </div>
  );
}
