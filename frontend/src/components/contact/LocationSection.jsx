import { assetUrl } from "../../config/site";
import { useFooterSettings } from "../../content/footerSettingsContext";
import { cleanGoogleMapsEmbed } from "../../content/googleMapsEmbed";
import { mapMessages } from "../../content/mapMessages";
import Button from "../ui/Button";
import SectionEmptyState from "../ui/SectionEmptyState";
import Skeleton from "../ui/Skeleton";
import LocationMap from "./LocationMap";

export default function LocationSection({ locale }) {
  const m = mapMessages[locale] ?? mapMessages.en;
  const { settings, status, refresh } = useFooterSettings();
  const url = cleanGoogleMapsEmbed(settings?.map_embed_url);
  return <section aria-labelledby="location-title" className="px-5 pb-10 sm:px-8 sm:pb-14 lg:px-12 lg:pb-16 xl:px-24">
    <div className="rounded-2xl bg-surface-about px-5 py-12 sm:px-8 sm:py-16">
      <div className="text-center"><h2 id="location-title" className="relative inline-block font-heading text-2xl font-bold text-ink sm:text-3xl">{m.title}<img src={assetUrl("media/title-lines.png")} alt="" className="absolute start-0 top-full mt-1 h-auto w-full opacity-60" /></h2></div>
      <div className="mt-10">{status === "loading" ? <div role="status" aria-busy="true"><span className="sr-only">{m.loading}</span><Skeleton className="h-64 w-full rounded-lg sm:h-80" /></div> : status === "error" && !settings ? <div role="alert" className="text-center"><p>{m.unavailable}</p><Button className="mt-3" onClick={() => void refresh()}>{m.retry}</Button></div> : url ? <LocationMap url={url} title={m.title} className="lg:!h-80" /> : <SectionEmptyState>{m.empty}</SectionEmptyState>}</div>
    </div>
  </section>;
}
