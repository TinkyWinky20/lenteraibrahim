// Preview-only synthetic GPS/orientation fixtures. Never shipped to production.
if (new URLSearchParams(location.search).has('qa')) {
  const mocks = [
    { latitude:3.146789,longitude:101.712345,locality:'Bukit Bintang',city:'Kuala Lumpur',region:'Kuala Lumpur',accuracy:24 },
    { latitude:3.105678,longitude:101.627891,locality:'Taman Jaya',city:'Petaling Jaya',region:'Selangor',accuracy:18 },
  ];
  let current=0, denied=false, failAddress=false, autoPermission='granted', watchId=0;
  const watches=new Map();
  const originalFetch=window.fetch.bind(window);
  const response=value=>Promise.resolve(new Response(JSON.stringify(value),{status:200,headers:{'Content-Type':'application/json'}}));
  window.fetch=(resource,options)=>{
    const url=typeof resource==='string'?resource:resource.url;
    if(url.includes('bigdatacloud.net')) {
      if(failAddress)return Promise.resolve(new Response('{}',{status:503}));
      const p=mocks[current];
      return response({countryCode:'MY',locality:p.locality,city:p.city,principalSubdivision:p.region,countryName:'Malaysia'});
    }
    if(url.includes('nominatim.openstreetmap.org'))return Promise.resolve(new Response('{}',{status:503}));
    if(url.includes('api.aladhan.com/v1/timings/'))return response({data:{timings:{Fajr:'05:58',Sunrise:'07:12',Dhuhr:'13:16',Asr:'16:43',Maghrib:'19:12',Isha:'20:26'},date:{hijri:{day:'24',month:{number:7},year:'1448'}}}});
    return originalFetch(resource, options);
  };
  Object.defineProperty(navigator,'geolocation',{configurable:true,value:{
    watchPosition(ok,err,options) {
      const id=++watchId; const p=mocks[current];
      const send=(accuracy,latitude,longitude)=>ok({coords:{accuracy,latitude,longitude},timestamp:Date.now()});
      const ts=denied?[setTimeout(()=>err({code:1,message:'QA denied'}),80)]:[
        setTimeout(()=>send(950,p.latitude+.008,p.longitude+.008),100),
        setTimeout(()=>send(p.accuracy,p.latitude,p.longitude),650)];
      watches.set(id,ts);return id;
    },
    clearWatch(id){(watches.get(id)||[]).forEach(clearTimeout);watches.delete(id);}
  }});
  if(!window.DeviceOrientationEvent)window.DeviceOrientationEvent=class extends Event{};
  Object.defineProperty(window.DeviceOrientationEvent,'requestPermission',{configurable:true,value:async()=>autoPermission});
  window.qaFixture = {
    location(i){current=i;denied=false;failAddress=false;},
    denyLocation(){denied=true;},
    noAddress(){failAddress=true;denied=false;},
    sensorPermission(state){autoPermission=state;},
    heading(angle,absolute=true){
      const ev=new Event(absolute?'deviceorientationabsolute':'deviceorientation');
      Object.defineProperties(ev,{alpha:{value:(360-angle)%360},absolute:{value:absolute}});
      window.dispatchEvent(ev);
    },
  };
}
