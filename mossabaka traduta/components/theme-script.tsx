export function ThemeScript() {
  const script = `(function(){try{var raw=localStorage.getItem('iq.theme');var theme=raw?JSON.parse(raw):null;var dark=theme==='dark'||(!theme&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(dark){document.documentElement.classList.add('dark');}}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
