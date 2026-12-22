// The root includes Jekyll's baseurl, including on a nested preview.
const root=document.documentElement.dataset.root;
export const asset=path=>root+path;
const paths={
  index:'',team:'team/',news:'news/',contact:'contact/',
  interaction:'research/interaction/',manipulation:'research/manipulation/',
  electromagnetics:'research/electromagnetics/',others:'research/others/',
  dexvitac:'2026/09/25/dexvitac-iros-2026.html',
  'lab-introduction':'2026/09/18/lab-introduction.html'
};

export function pageLink(name,en,dark=!__LIGHT__){
  const search=new URLSearchParams();
  if(en)search.set('lang','en');
  if(dark)search.set('theme','dark');
  return root+paths[name]+(search.size?'?'+search:'');
}
