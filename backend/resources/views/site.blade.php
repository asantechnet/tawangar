<!doctype html>
<html lang="{{ $locale }}" dir="{{ in_array($locale, ['fa', 'ps']) ? 'rtl' : 'ltr' }}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{{ $title }}</title>
    <meta name="description" content="{{ $description }}" />
    <meta name="robots" content="{{ $isIndexable ? 'index, follow' : 'noindex, nofollow' }}" />
    @if ($isIndexable)
      <link rel="canonical" href="{{ $canonical }}" />
      @if (array_key_exists($page, $seo[$locale]['pages']))
        @foreach ($seo as $language => $translation)
          <link rel="alternate" hreflang="{{ $language }}" href="{{ $siteUrl . ($language === 'en' ? '' : '/' . $language) . ($page === '' ? ($language === 'en' ? '/' : '') : '/' . $page) }}" />
        @endforeach
        <link rel="alternate" hreflang="x-default" href="{{ $siteUrl . ($page === '' ? '/' : '/' . $page) }}" />
      @endif
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Tawangar Educational Consultancy" />
      <meta property="og:title" content="{{ $title }}" />
      <meta property="og:description" content="{{ $description }}" />
      <meta property="og:url" content="{{ $canonical }}" />
      @if ($heroImage)
        <meta property="og:image" content="{{ url($heroImage) }}" />
        <meta name="twitter:card" content="summary_large_image" />
      @endif
    @endif
    <link rel="preconnect" href="https://api.fontshare.com" />
    <link rel="preconnect" href="https://cdn.fontshare.com" crossorigin />
    <link href="https://api.fontshare.com/v2/css?f%5B%5D=satoshi%40400%2C500%2C700&display=swap" rel="stylesheet" />
    <link data-tawangar-favicon rel="icon" type="image/png" href="{{ $assetBase }}/assets/media/favicon.png" />
    @if ($heroImage)
      <link rel="preload" as="image" href="{{ $heroImage }}" fetchpriority="high" />
    @endif
    @foreach ($assets['styles'] as $style)
      <link rel="stylesheet" href="{{ $style }}" />
    @endforeach
    <script>window.__INITIAL_DATA__ = {{ Illuminate\Support\Js::from($initialData) }}; window.__SITE_URL__ = {{ Illuminate\Support\Js::from($siteUrl) }}; window.__SEO_PATH__ = window.location.pathname;</script>
    @if ($assets['dev'])
      <script type="module">
        import RefreshRuntime from '{{ $assets['dev'] }}/@react-refresh';
        RefreshRuntime.injectIntoGlobalHook(window);
        window.$RefreshReg$ = () => {};
        window.$RefreshSig$ = () => (type) => type;
        window.__vite_plugin_react_preamble_installed__ = true;
      </script>
      <script type="module" src="{{ $assets['dev'] }}/@vite/client"></script>
    @endif
    <script type="module" src="{{ $assets['script'] }}"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
