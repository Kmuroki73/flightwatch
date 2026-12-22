// Songa travel offers: cached fares and Travelpayouts partner links.
const PARTNERS = {
  aviasales: {url:'https://www.aviasales.com/',fallback:'https://aviasales.tpx.gr/HWfDbEsr'},
  airhelp: {url:'https://www.airhelp.com/',fallback:'https://airhelp.tpx.gr/n7vOlnPq'},
  airalo: {url:'https://www.airalo.com/',fallback:'https://airalo.tpx.gr/RewXMDOO'},
  klook: {url:'https://www.klook.com/',fallback:'https://klook.tpx.gr/SyWm87CA'},
  welcomepickups: {url:'https://welcomepickups.com/',fallback:'https://tpx.gr/DS8QIjeO'},
  kiwitaxi: {url:'https://kiwitaxi.com/',fallback:'https://kiwitaxi.tpx.gr/kXGnVh1E'},
  compensair: {url:'https://compensair.com/',fallback:'https://compensair.tpx.gr/KXgE2hel'},
  yesim: {url:"https://yesim.tech",fallback:null},
  localrent: {url:"https://localrent.com/en",fallback:null},
  tiqets: {url:"https://tiqets.com",fallback:null},
  kiwi: {url:"https://kiwi.com",fallback:null},
  gigsky: {url:"https://app.gigsky.com",fallback:null},
  gettransfer: {url:"https://gettransfer.com",fallback:null},
  drimsim: {url:"https://w1.drimsim.com",fallback:null},
  getrentacar: {url:"https://getrentacar.com",fallback:null},
  gocity: {url:"https://gocity.com",fallback:null},
  economybookings: {url:"https://www.economybookings.com",fallback:null},
  bikesbooking: {url:"https://bikesbooking.com",fallback:null},
  qeeq: {url:"https://qeeq.com",fallback:null},
  wegotrip: {url:"https://wegotrip.com",fallback:null},
  autoeurope: {url:"https://autoeurope.eu",fallback:null},
  radicalstorage: {url:"https://radicalstorage.com",fallback:null},
  intui: {url:"https://intui.travel",fallback:null},
  saily: {url:"https://saily.com",fallback:null},
  kkday: {url:"https://kkday.com",fallback:null}
};
const reply = (data,status=200) => new Response(JSON.stringify(data),{
  status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}
});
export async function onRequest({request,env}) {
  const token = env.TRAVELPAYOUTS_API_TOKEN;
  const url = new URL(request.url);
  if (request.method === 'GET') {
    const origin = (url.searchParams.get('origin')||'').toUpperCase();
    const destination = (url.searchParams.get('destination')||'').toUpperCase();
    const date = url.searchParams.get('date')||'';
    if (!/^[A-Z]{3}$/.test(origin)||!/^[A-Z]{3}$/.test(destination)||origin===destination||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||
        new Date(date).toISOString().slice(0,10)!==date||date<new Date().toISOString().slice(0,10)) {
      return reply({error:'Enter two different airport codes and a valid future date.'},400);
    }
    if (!token) return reply({error:'Fare data is not connected yet. You can still check prices with Aviasales.'},503);
    const q = new URLSearchParams({origin,destination,departure_at:date,one_way:'true',unique:'false',
      sorting:'price',currency:'usd',market:'ke',limit:'30',page:'1'});
    try {
      const res = await fetch('https://api.travelpayouts.com/aviasales/v3/prices_for_dates?'+q,
        {headers:{'X-Access-Token':token}});
      if (!res.ok) return reply({error:'The fare provider is temporarily unavailable.'},502);
      const data = await res.json();
      const today=new Date().toISOString().slice(0,10);
      const mapFares=(payload,accept)=>(Array.isArray(payload.data)?payload.data:[]).filter(f=>
        f && accept(String(f.departure_at||'').slice(0,10)) && Number(f.price)>0 &&
        typeof f.link==='string' && f.link.startsWith('/search/') && f.link.length<1500
      ).map(f=>({price:Number(f.price),currency:'USD',airline:String(f.airline||''),
        flightNumber:String(f.flight_number||''),departure:f.departure_at,transfers:Number(f.transfers||0),
        link:f.link})).sort((a,b)=>a.price-b.price);
      let fares=mapFares(data,d=>d===date);
      let alternativeDates=false;
      if (!fares.length) {
        try {
          q.set('departure_at',date.slice(0,7));
          const nearby=await fetch('https://api.travelpayouts.com/aviasales/v3/prices_for_dates?'+q,
            {headers:{'X-Access-Token':token}});
          if (nearby.ok) {
            fares=mapFares(await nearby.json(),d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d>=today&&d!==date).slice(0,8);
            alternativeDates=fares.length>0;
          }
        } catch {}
      }
      return reply({fares,alternativeDates,checkedAt:new Date().toISOString(),source:'Aviasales cached fares'});
    } catch { return reply({error:'The fare provider is temporarily unavailable.'},502); }
  }
  if (request.method === 'POST') {
    let body;
    try { body=await request.json(); } catch { return reply({error:'Invalid request.'},400); }
    const partner=PARTNERS[body.partner];
    if (!partner) return reply({error:'Unknown partner.'},400);
    let destination=partner.url;
    if (body.partner==='aviasales' && typeof body.farePath==='string' &&
        /^\/search\/[A-Za-z0-9_/?=&%.,-]{1,1450}$/.test(body.farePath)) {
      destination='https://www.aviasales.com'+body.farePath;
    }
    const sub=String(body.subId||'songa').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,60)||'songa';
    if (!token) return reply({url:partner.fallback,attributed:false});
    try {
      const res=await fetch('https://api.travelpayouts.com/links/v1/create',{
        method:'POST',headers:{'Content-Type':'application/json','X-Access-Token':token},
        body:JSON.stringify({trs:Number(env.TRAVELPAYOUTS_PROJECT_ID||622417),
          marker:Number(env.TRAVELPAYOUTS_MARKER||827392),shorten:false,links:[{url:destination,sub_id:sub}]})
      });
      const data=await res.json();
      const link=data?.result?.links?.[0];
      if (res.ok && link?.code==='success' && typeof link.partner_url==='string' && link.partner_url.startsWith('https://'))
        return reply({url:link.partner_url,attributed:true});
    } catch {}
    return reply({url:partner.fallback,attributed:false});
  }
  return reply({error:'Method not allowed.'},405);
}
