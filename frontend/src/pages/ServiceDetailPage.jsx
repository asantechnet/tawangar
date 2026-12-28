import { useEffect, useState } from "react";
import { getPublicService } from "../content/servicesApi";
import { serviceStateMessages } from "../components/services/serviceStateMessages";
import Skeleton from "../components/ui/Skeleton";
import Button from "../components/ui/Button";

export default function ServiceDetailPage({ locale, slug }) {
  const messages = serviceStateMessages[locale] ?? serviceStateMessages.en;
  const [state, setState] = useState({ loading: true, error: false, data: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getPublicService(slug, locale, controller.signal).then((data) => setState({ loading: false, error: false, data })).catch(() => { if (!controller.signal.aborted) setState({ loading: false, error: true, data: null }); });
    return () => controller.abort();
  }, [slug, locale, attempt]);
  return <main lang={locale} className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10">
    {state.error ? <div role="alert" className="py-16 text-center"><p>{messages.error}</p><Button variant="outline" className="mt-4" onClick={() => { setState({ loading: true, error: false, data: null }); setAttempt((value) => value + 1); }}>{messages.retry}</Button></div> : <div aria-busy={state.loading} className="grid items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="order-2 rounded-2xl bg-white p-7 sm:p-10 lg:order-1 lg:p-12">
        <h1 className="font-heading text-2xl font-bold text-ink sm:text-4xl">{state.loading ? <Skeleton className="h-10 w-3/4" /> : state.data?.translation?.title || messages.missing}</h1>
        <div className="mt-6 text-justify text-base leading-8 text-gray-10 sm:text-lg">{state.loading ? <div className="space-y-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-5 w-full" />)}</div> : <p className="whitespace-pre-line">{state.data?.translation?.description}</p>}</div>
      </div>
      <div className="order-1 flex min-h-64 items-center justify-center overflow-hidden rounded-2xl bg-white lg:order-2 lg:min-h-96">{state.loading ? <Skeleton className="size-full min-h-64 rounded-2xl lg:min-h-96" /> : state.data?.image ? <img src={state.data.image} alt="" className="h-full max-h-[36rem] w-full object-contain" /> : <div aria-hidden="true" className="size-full min-h-64 rounded-2xl bg-brand-primary/5 lg:min-h-96" />}</div>
    </div>}
  </main>;
}
