import { ArrowRight, CircleHelp } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { localizedPath } from "../../lib/localizedPath";
import Skeleton from "../ui/Skeleton";
import { serviceIcons } from "./serviceIcons";

function ServiceDescription({ text }) {
  const measureRef = useRef(null);
  const [desktopText, setDesktopText] = useState(text);

  useEffect(() => {
    const element = measureRef.current;
    if (!element) return undefined;
    let active = true;
    const measure = () => {
      const node = element.firstChild;
      if (!node || !element.clientWidth) return;
      const range = document.createRange();
      const words = [...text.matchAll(/\S+/gu)];
      let previousTop = null;
      let line = 0;
      for (const word of words) {
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        const rect = range.getClientRects()[0];
        if (!rect) continue;
        if (previousTop === null || Math.abs(rect.top - previousTop) > 1) {
          line += 1;
          previousTop = rect.top;
        }
        if (line === 5) {
          const end = word.index + word[0].length;
          const result =
            end < text.trimEnd().length ? `${text.slice(0, end)}…` : text;
          if (active) setDesktopText(result);
          return;
        }
      }
      if (active) setDesktopText(text);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    document.fonts?.ready.then(() => {
      if (active) measure();
    });
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [text]);

  return (
    <div className="relative mt-3 w-full text-sm leading-6 text-gray-10 sm:text-base">
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inset-x-0 top-0"
      >
        {text}
      </span>
      <p className="line-clamp-4 lg:hidden">{text}</p>
      <p className="hidden lg:line-clamp-5">{desktopText}</p>
    </div>
  );
}

export default function ServiceCard({ service, locale, missing }) {
  const Icon = serviceIcons[service?.icon] ?? CircleHelp;
  const loading = !service;
  const body = (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.07)]"
      >
        <div className="absolute inset-x-0 bottom-14 top-0 rounded-t-[12px] bg-white lg:rounded-t-[16px]" />
        <div className="absolute bottom-0 end-0 start-[82px] h-14 rounded-ee-[12px] bg-white lg:rounded-ee-[16px]" />
        <svg
          className="absolute bottom-0 start-0 h-14 w-[82px] rtl:scale-x-[-1]"
          viewBox="0 0 82 56"
        >
          <path
            className="fill-white lg:hidden"
            d="M0 0 H82 V56 Q72 56 72 46 V18 Q72 8 62 8 H12 Q0 8 0 0 Z"
          />
          <path
            className="hidden fill-white lg:block"
            d="M0 0 H82 V56 Q70 56 70 44 V20 Q70 8 58 8 H12 Q0 8 0 0 Z"
          />
        </svg>
      </div>
      <div className="relative flex min-h-[254px] flex-col items-center px-12 pb-7 pt-9 text-center sm:px-14 lg:px-16">
        {loading ? (
          <Skeleton className="size-12 rounded-lg" />
        ) : (
          <Icon
            aria-hidden="true"
            strokeWidth={1.7}
            className="size-12 text-brand-primary transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:rotate-6 group-focus-visible:-translate-y-1 group-focus-visible:rotate-6 motion-reduce:transition-none motion-reduce:group-hover:transform-none motion-reduce:group-focus-visible:transform-none"
          />
        )}
        <h3 className="relative mt-4 font-heading text-xl font-bold text-ink after:absolute after:-bottom-1 after:start-0 after:h-0.5 after:w-full after:origin-center after:scale-x-0 after:bg-brand-primary after:transition-transform after:duration-500 group-hover:after:scale-x-100 group-focus-visible:after:scale-x-100 motion-reduce:after:transition-none sm:text-2xl">
          {loading ? (
            <Skeleton className="h-7 w-36" />
          ) : (
            service.translation?.title || missing
          )}
        </h3>
        {loading ? (
          <div className="mt-3 w-full space-y-2">
            <Skeleton className="mx-auto h-4 w-full" />
            <Skeleton className="mx-auto h-4 w-11/12" />
            <Skeleton className="mx-auto h-4 w-4/5" />
            <Skeleton className="mx-auto h-4 w-11/12" />
            <Skeleton className="mx-auto hidden h-4 w-1/3 lg:block" />
          </div>
        ) : (
          <ServiceDescription
            text={service.translation?.description || missing}
          />
        )}
      </div>
      <span className="absolute bottom-0 start-0 grid h-[40px] w-[60px] place-items-center text-white">
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full text-brand-primary transition-colors duration-300 group-hover:text-brand-primary-hover group-focus-visible:text-brand-primary-hover motion-reduce:transition-none"
          viewBox="0 0 60 40"
        >
          <rect
            className="lg:hidden"
            width="60"
            height="40"
            rx="6"
            fill="currentColor"
          />
          <rect
            className="hidden lg:block"
            width="60"
            height="40"
            rx="8"
            fill="currentColor"
          />
        </svg>
        <ArrowRight
          aria-hidden="true"
          className="relative size-5 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 rtl:group-focus-visible:-translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-focus-visible:translate-x-0"
        />
      </span>
    </>
  );
  return loading ? (
    <div aria-hidden="true" className="relative min-h-[300px]">
      {body}
    </div>
  ) : (
    <Link
      className="group relative block min-h-[300px] rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary"
      to={localizedPath(locale, `services/${service.slug}`)}
    >
      {body}
    </Link>
  );
}
