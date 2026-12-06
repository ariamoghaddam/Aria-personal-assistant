const CACHE='aria-noir-shell-v1';
const shell=['/','/index.html','/manifest.webmanifest','/icon.svg','/cloud-config.js','/supabase-lite.js','/cloud-sync.js','/voice-server-helper.js','/notification-center.js','/noir/app.js','/noir/data.js','/noir/noir.css',...['dawn','night','drums','metro','projects','journal','scores'].map(name=>'/noir/'+name+'.webp')];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aria-noir-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||!shell.includes(url.pathname)||url.searchParams.has('_vercel_share'))return;
 event.respondWith(fetch(event.request).then(response=>{
  if(response.ok&&response.url.startsWith(self.location.origin+'/')){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(url.pathname,copy)))}
  return response
 }).catch(()=>caches.match(url.pathname)));
});
self.addEventListener('push',event=>{
  let data={};
  try{data=event.data?event.data.json():{}}catch(_){data={title:'ARIA',body:event.data?event.data.text():'یادآوری جدید'}}
  const title=data.title||'ARIA';
  const options={body:data.body||'یک یادآوری داری',tag:data.tag||'aria-reminder',renotify:true,silent:false,timestamp:Date.now(),data:data.url||'./'};
  event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();const url=event.notification.data||'./';
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list){if('focus'in client)return client.focus()}if(clients.openWindow)return clients.openWindow(url)}));
});