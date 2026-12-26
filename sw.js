// Notifications of the iPhone icon. The signal is empty: the text is asked from our own server with the secret key of this phone.
// No fetch handler on purpose: this file never keeps or changes any page.
var X='https://script.google.com/macros/s/AKfycbxe96NGxREuIuv5od0tkhrEzf001AyP9mEeyuI5_X4wiVc_ozGwriBr5UiG_EBuN9rlxw/exec';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
function get(q){return fetch(X+'?'+q,{credentials:'omit',cache:'no-store'}).then(function(r){return r.json()})}
function show(t,b,tag,go){return self.registration.showNotification(t,{body:b,tag:tag,icon:'icon-192.png',data:{go:go}})}
// A signal must always show something: the last text again, without sound and in the same place
function keep(m,k){m.at=Date.now();m.k=k;return caches.open('pn').then(function(c){return c.put('m',new Response(JSON.stringify(m)))}).catch(function(){})}
function again(k){return caches.open('pn').then(function(c){return c.match('m')}).then(function(r){return r?r.json():null}).then(function(m){
  if(!m||m.k!==k||Date.now()-m.at>12e4)throw 0;return self.registration.showNotification(m.t,{body:m.b,tag:m.id,icon:'icon-192.png',silent:true,data:{go:m.go}})})}
self.addEventListener('push',function(e){
  var K='';e.waitUntil(caches.open('pn').then(function(c){return c.match('k')}).then(function(r){return r?r.text():''}).then(function(k){
    if(!k)throw 0;
    K=k;return Promise.race([get('dk='+encodeURIComponent(k)),new Promise(function(o,x){setTimeout(x,9000)})]);
  }).then(function(a){
    if(!a||!a.l)throw 0;
    if(!a.l.length)return again(K); // two messages close together: the first signal already showed both
    return keep(a.l[a.l.length-1],K).then(function(){return Promise.all(a.l.map(function(m){return show(m.t,m.b,m.id,m.go).then(function(){return get('pq='+encodeURIComponent(m.id)+'&d='+encodeURIComponent(m.d)).catch(function(){})})}))});
  }).catch(function(){return show('Dominant','Yangi xabar bor','yangi','')})); // no receipt: Telegram brings the text
});
self.addEventListener('notificationclick',function(e){
  var go=e.notification.data&&e.notification.data.go||'';e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++)if('focus' in l[i]&&!/(cam|app)\.html/.test(l[i].url)){l[i].postMessage({go:go});return l[i].focus()}
    return self.clients.openWindow('./#go='+go);
  }));
});
