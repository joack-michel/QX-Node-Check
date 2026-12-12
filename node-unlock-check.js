/*
 * Quantumult X · 节点解锁检测 v0.1.0 (测试版)
 * [task_local]
 * event-interaction node-unlock-check.js, tag=节点解锁检测, img-url=checkmark.seal.system, enabled=true
 * Reference: Quantumult X official sample-task.js / sample-configuration-api.js;
 * KOP-XIAO/QuantumultX Scripts/streaming-ui-check.js (UI / public endpoint reference);
 * lmc999/RegionRestrictionCheck (service detection signals).
 * No account credentials, policy writes, certificate bypass or response logging.
 * Anonymous probes are indicative, not proof of authenticated service access.
 */
(async function () {
  'use strict';
  const TITLE = '节点解锁检测';
  const ORDER = ['ChatGPT','Gemini','Claude','Netflix','Disney+','YouTube Premium','TikTok'];
  const TIMEOUT = 7000;
  const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
  const UNKNOWN = {state:'unknown'};
  const NO = {state:'no'};
  const result = (state, region) => ({state, region:country(region)});
  const env = typeof $environment !== 'undefined' ? $environment : {};
  const selected = typeof env.params === 'string' ? env.params : '';
  let policy = selected, nodeLabel = selected || '未知 ❓', landing = '';
  let finished = false;
  const rows = ORDER.map(() => UNKNOWN);
  const html = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ISO3 = {"ABW":"AW","AFG":"AF","AGO":"AO","AIA":"AI","ALA":"AX","ALB":"AL","AND":"AD","ARE":"AE","ARG":"AR","ARM":"AM","ASM":"AS","ATA":"AQ","ATF":"TF","ATG":"AG","AUS":"AU","AUT":"AT","AZE":"AZ","BDI":"BI","BEL":"BE","BEN":"BJ","BES":"BQ","BFA":"BF","BGD":"BD","BGR":"BG","BHR":"BH","BHS":"BS","BIH":"BA","BLM":"BL","BLR":"BY","BLZ":"BZ","BMU":"BM","BOL":"BO","BRA":"BR","BRB":"BB","BRN":"BN","BTN":"BT","BVT":"BV","BWA":"BW","CAF":"CF","CAN":"CA","CCK":"CC","CHE":"CH","CHL":"CL","CHN":"CN","CIV":"CI","CMR":"CM","COD":"CD","COG":"CG","COK":"CK","COL":"CO","COM":"KM","CPV":"CV","CRI":"CR","CUB":"CU","CUW":"CW","CXR":"CX","CYM":"KY","CYP":"CY","CZE":"CZ","DEU":"DE","DJI":"DJ","DMA":"DM","DNK":"DK","DOM":"DO","DZA":"DZ","ECU":"EC","EGY":"EG","ERI":"ER","ESH":"EH","ESP":"ES","EST":"EE","ETH":"ET","FIN":"FI","FJI":"FJ","FLK":"FK","FRA":"FR","FRO":"FO","FSM":"FM","GAB":"GA","GBR":"GB","GEO":"GE","GGY":"GG","GHA":"GH","GIB":"GI","GIN":"GN","GLP":"GP","GMB":"GM","GNB":"GW","GNQ":"GQ","GRC":"GR","GRD":"GD","GRL":"GL","GTM":"GT","GUF":"GF","GUM":"GU","GUY":"GY","HKG":"HK","HMD":"HM","HND":"HN","HRV":"HR","HTI":"HT","HUN":"HU","IDN":"ID","IMN":"IM","IND":"IN","IOT":"IO","IRL":"IE","IRN":"IR","IRQ":"IQ","ISL":"IS","ISR":"IL","ITA":"IT","JAM":"JM","JEY":"JE","JOR":"JO","JPN":"JP","KAZ":"KZ","KEN":"KE","KGZ":"KG","KHM":"KH","KIR":"KI","KNA":"KN","KOR":"KR","KWT":"KW","LAO":"LA","LBN":"LB","LBR":"LR","LBY":"LY","LCA":"LC","LIE":"LI","LKA":"LK","LSO":"LS","LTU":"LT","LUX":"LU","LVA":"LV","MAC":"MO","MAF":"MF","MAR":"MA","MCO":"MC","MDA":"MD","MDG":"MG","MDV":"MV","MEX":"MX","MHL":"MH","MKD":"MK","MLI":"ML","MLT":"MT","MMR":"MM","MNE":"ME","MNG":"MN","MNP":"MP","MOZ":"MZ","MRT":"MR","MSR":"MS","MTQ":"MQ","MUS":"MU","MWI":"MW","MYS":"MY","MYT":"YT","NAM":"NA","NCL":"NC","NER":"NE","NFK":"NF","NGA":"NG","NIC":"NI","NIU":"NU","NLD":"NL","NOR":"NO","NPL":"NP","NRU":"NR","NZL":"NZ","OMN":"OM","PAK":"PK","PAN":"PA","PCN":"PN","PER":"PE","PHL":"PH","PLW":"PW","PNG":"PG","POL":"PL","PRI":"PR","PRK":"KP","PRT":"PT","PRY":"PY","PSE":"PS","PYF":"PF","QAT":"QA","REU":"RE","ROU":"RO","RUS":"RU","RWA":"RW","SAU":"SA","SDN":"SD","SEN":"SN","SGP":"SG","SGS":"GS","SHN":"SH","SJM":"SJ","SLB":"SB","SLE":"SL","SLV":"SV","SMR":"SM","SOM":"SO","SPM":"PM","SRB":"RS","SSD":"SS","STP":"ST","SUR":"SR","SVK":"SK","SVN":"SI","SWE":"SE","SWZ":"SZ","SXM":"SX","SYC":"SC","SYR":"SY","TCA":"TC","TCD":"TD","TGO":"TG","THA":"TH","TJK":"TJ","TKL":"TK","TKM":"TM","TLS":"TL","TON":"TO","TTO":"TT","TUN":"TN","TUR":"TR","TUV":"TV","TWN":"TW","TZA":"TZ","UGA":"UG","UKR":"UA","UMI":"UM","URY":"UY","USA":"US","UZB":"UZ","VAT":"VA","VCT":"VC","VEN":"VE","VGB":"VG","VIR":"VI","VNM":"VN","VUT":"VU","WLF":"WF","WSM":"WS","YEM":"YE","ZAF":"ZA","ZMB":"ZM","ZWE":"ZW"};
  const ISO2 = new Set(Object.values(ISO3));
  function country(x) {
    const code = typeof x === 'string' ? x.trim().toUpperCase() : '';
    return code === 'UK' ? 'GB' : ISO2.has(code) ? code : (ISO3[code] || '');
  }
  function flag(x) {
    const c = country(x);
    if (!c) return '❓';
    if (c === 'TW') return '🇨🇳';
    return String.fromCodePoint(...c.split('').map(ch => 127397 + ch.charCodeAt(0)));
  }
  function render(r) {
    const f = r.region ? ' ➞「' + flag(r.region) + '」' : '';
    return ({yes:'支持'+f+' 🎉', full:'完整支持'+f+' 🎉', partial:'样本受限'+f+' ⚠️', reachable:'可达'+f+' ❓', no:'未支持'+f+' 🚫', timeout:'检测超时 ⏳', unknown:'未知'+f+' ❓'})[r.state] || '未知 ❓';
  }
  function finish() {
    if (finished) return;
    finished = true;
    const sep = '--------------------------------------';
    const lines = ORDER.map((name,i) => '<b>'+html(name)+': </b>'+html(render(rows[i])));
    const body = '<p style="text-align:center;font-family:-apple-system;font-size:large;font-weight:normal">' +
      '<b>落地</b> ➞ '+flag(landing)+'<br>'+sep+'<br><br>'+lines.join('<br><br>')+
      '<br><br>'+sep+'<br><font color="#CD5C5C"><b>节点</b> ➞ '+html(nodeLabel)+'</font></p>';
    $done({title:TITLE,htmlMessage:body});
  }
  function deadline(p, ms) {
    let id;
    return Promise.race([Promise.resolve(p),new Promise((_,reject)=>{id=setTimeout(()=>reject(new Error('TIMEOUT')),ms);})]).finally(()=>clearTimeout(id));
  }
  async function request(url, extra={}) {
    if (!policy) throw new Error('NO_POLICY');
    const opts = {policy, redirection:false, 'skip-cert-verify':false, 'auto-cookie':false};
    const req = {url,method:extra.method||'GET',opts,headers:Object.assign({'User-Agent':UA,'Accept-Language':'en-US,en;q=0.9','Accept':'*/*'},extra.headers||{})};
    if (extra.body !== undefined) req.body=extra.body;
    const raw = await deadline($task.fetch(req), TIMEOUT);
    const headers = {};
    Object.keys(raw.headers||{}).forEach(k=>headers[k.toLowerCase()]=String(raw.headers[k]));
    return {status:Number(raw.statusCode),body:typeof raw.body==='string'?raw.body:'',headers};
  }
  const ok = r => r.status>=200 && r.status<300;
  const json = s => {try{return JSON.parse(s);}catch(_){return null;}};
  const match = (s,re) => (s.match(re)||[])[1]||'';
  const trace = r => ok(r) && /^ip=/m.test(r.body) ? country(match(r.body,/^loc=([A-Z]{2})\s*$/m)) : '';
  const challenge = r => r.status===429 || r.headers['cf-mitigated']==='challenge' || /<title>\s*(?:just a moment|access denied|attention required)|cf-chl-|captcha-delivery/i.test(r.body);
  const blocked = r => r.status===451 || /unsupported_country(?:_region_territory)?|app-unavailable-in-region|not available in your (?:country|region|location)|forbidden-location/i.test((r.headers.location||'')+' '+r.body);
  function classifyError(e) { return /timeout|timed out/i.test(String(e && (e.error||e.message)||e)) ? {state:'timeout'} : UNKNOWN; }
  async function safe(fn) {try{return await fn();}catch(e){return classifyError(e);}}
  async function optional(fn) {try{return await fn();}catch(_){return null;}}
  async function resolvePolicy() {
    if (!selected) return false;
    // Pin the actual leaf before testing, rather than allowing an automatic group to change mid-run.
    try {
      const s=await optional(()=>deadline($configuration.sendMessage({action:'get_policy_state',content:selected}),1500));
      const chain=s && !s.error && s.ret ? s.ret[selected] : null;
      if (Array.isArray(chain) && chain.length && typeof chain[chain.length-1]==='string' && chain[chain.length-1]) {
        policy=chain[chain.length-1]; nodeLabel=policy; return true;
      }
      // For a direct node, the policy-state dictionary may have no entry. Verify it is a server.
      const d=await deadline($configuration.sendMessage({action:'get_server_description',content:selected}),1500);
      if (d && !d.error && d.ret && typeof d.ret[selected]==='string' && d.ret[selected]) return true;
      if (/^(direct|reject)$/i.test(selected)) return true;
    } catch (_) {}
    nodeLabel='未知 ❓'; return false;
  }
  async function exitCountry() {
    const r=await optional(()=>request('https://www.cloudflare.com/cdn-cgi/trace'));
    if (r && trace(r)) return trace(r);
    const alt=await request('https://ipinfo.io/json');
    const data=json(alt.body);
    return ok(alt) && data && data.ip ? country(data.country) : '';
  }
  async function chatGPT() {
    const [web,ios,t]=await Promise.all([
      request('https://api.openai.com/compliance/cookie_requirements'),
      optional(()=>request('https://ios.chat.openai.com/')),
      optional(()=>request('https://chatgpt.com/cdn-cgi/trace'))
    ]);
    const c=t?trace(t):'';
    if (blocked(web)) return result('no',c);
    if (ios && /disallowed isp|sorry, you have been blocked|unsupported_country/i.test(ios.body)) return result('no',c);
    const data=json(web.body);
    const webPass=ok(web)&&data&&typeof data==='object'&&!Array.isArray(data)&&!data.error&&Object.keys(data).length>0;
    const iosPass=ios&&/request is not allowed\. please try again later\./i.test(ios.body)&&!challenge(ios);
    if (webPass && iosPass) return result('yes',c);
    if (webPass || iosPass) return result('reachable',c);
    return result('unknown',c);
  }
  async function gemini() {
    const r=await request('https://gemini.google.com/');
    if (challenge(r)) return UNKNOWN;
    if (blocked(r)) return NO;
    const c=country(match(r.body,/,2,1,200,"([A-Z]{3})"/));
    if (ok(r)&&/45631641\s*,\s*null\s*,\s*true/.test(r.body)) return result('yes',c);
    return result('unknown',c);
  }
  async function claude() {
    const [r,t]=await Promise.all([request('https://claude.ai/'),optional(()=>request('https://claude.ai/cdn-cgi/trace'))]);
    const c=t?trace(t):'';
    if (blocked(r)) return result('no',c);
    if (challenge(r)) return result('unknown',c);
    if (ok(r)&&/Claude/i.test(r.body)&&/log in|sign up|sign in|continue with google/i.test(r.body)) return result('yes',c);
    if (r.status>=300&&r.status<400&&/^(?:https:\/\/claude\.ai)?\/(?:login|sign-in)(?:[/?#]|$)/i.test(r.headers.location||'')) return result('reachable',c);
    return result('unknown',c);
  }
  function netflixProbe(r) {
    if (!r || challenge(r)) return {};
    const rc=match(r.body,/"requestCountry"\s*:\s*\{[^{}]*?"id"\s*:\s*"([A-Z]{2})"/);
    const allow=match(r.body,/"requestCountry"\s*:\s*\{[^{}]*?"status"\s*:\s*"([A-Z_]+)"/);
    const c=country(rc)||country(match(r.headers['x-originating-url']||'',/netflix\.com\/([a-z]{2})(?:-[a-z]{2})?\/title\//i));
    const available=match(r.body,/"metaData"\s*:\s*\{[^{}]*?"isAvailable"\s*:\s*(true|false)/);
    if (blocked(r)||allow==='DENY') return {no:true,c};
    if (ok(r)&&available==='true') return {yes:true,c};
    if (r.status===404||available==='false') return {missing:true,c};
    // Do not equate generic HTTP 200 / 403 with catalog access or blocking.
    return {c};
  }
  async function netflix() {
    const ids=['80057281','70143836','81280792'];
    const raw=await Promise.all(ids.map(id=>safe(async()=>{
      let r=await request('https://www.netflix.com/title/'+id);
      if (r.status>=300&&r.status<400) {
        const loc=r.headers.location||'';
        if (/^https:\/\/www\.netflix\.com\/[a-z]{2}(?:-[a-z]{2})?\/title\/\d+(?:[?#].*)?$/i.test(loc)) r=await request(loc);
      }
      return r;
    })));
    if (raw.every(r=>r.state==='timeout')) return {state:'timeout'};
    const p=raw.map(r=>r.state?{}:netflixProbe(r));
    const c=p.find(x=>x.c)?.c;
    const full=p.slice(1).find(x=>x.yes);
    if (full) return result('full',full.c||c);
    if (p.every(x=>x.no)) return result('no',c);
    if (p[0].yes&&p.slice(1).every(x=>x.missing)) return result('partial',p[0].c||c);
    if (p[0].yes) return result('yes',p[0].c||c);
    return result('unknown',c);
  }
  async function disney() {
    // Public browser application identifier, not a user/account token. The response is never logged or persisted.
    const r=await request('https://disney.api.edge.bamgrid.com/graph/v1/device/graphql',{
      method:'POST',headers:{'Content-Type':'application/json','Authorization':'ZGlzbmV5JmJyb3dzZXImMS4wLjA.Cu56AgSfBTDag5NiRA81oLHkDZfu5L3CKadnefEAY84'},
      body:JSON.stringify({query:'mutation registerDevice($input: RegisterDeviceInput!) { registerDevice(registerDevice: $input) { grant { grantType assertion } } }',variables:{input:{applicationRuntime:'chrome',attributes:{browserName:'chrome',browserVersion:'131.0.0.0',manufacturer:'apple',model:null,operatingSystem:'macintosh',operatingSystemVersion:'10.15.7',osDeviceIds:[]},deviceFamily:'browser',deviceLanguage:'en',deviceProfile:'macosx'}}})
    });
    if (challenge(r)) return UNKNOWN;
    if (blocked(r)) return NO;
    const s=json(r.body)?.extensions?.sdk?.session;
    const c=country(s?.location?.countryCode);
    if (ok(r)&&s?.inSupportedLocation===true) return result('yes',c);
    if (ok(r)&&s?.inSupportedLocation===false) return result('no',c);
    return UNKNOWN;
  }
  async function youtube() {
    const r=await request('https://www.youtube.com/premium');
    if (challenge(r)) return UNKNOWN;
    if (blocked(r)) return NO;
    const c=country(match(r.body,/"GL"\s*:\s*"([A-Z]{2})"/));
    if (ok(r)&&/youtube\s*premium/i.test(r.body)&&/get youtube premium|try (?:it )?free|start (?:your )?(?:free )?trial|offerId|purchaseButtonRenderer/i.test(r.body)) return result('yes',c);
    return result('unknown',c);
  }
  async function tiktok() {
    const r=await request('https://www.tiktok.com/');
    if (challenge(r)) return UNKNOWN;
    if (blocked(r)) return NO;
    const data=json(match(r.body,/<script[^>]*id=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>([\s\S]*?)<\/script>/i));
    const context=data?.__DEFAULT_SCOPE__?.['webapp.app-context'];
    const c=country(context?.region);
    // Region-bearing web app data supports a web-layer result only.
    if (ok(r)&&c) return result('yes',c);
    return UNKNOWN;
  }
  const watchdog=setTimeout(finish,20000);
  try {
    if (!(await resolvePolicy())) return;
    const jobs=[chatGPT,gemini,claude,netflix,disney,youtube,tiktok];
    await Promise.all([
      safe(async()=>{landing=await exitCountry();return UNKNOWN;}),
      ...jobs.map((job,i)=>safe(job).then(r=>{rows[i]=r;}))
    ]);
  } catch (_) {} finally {clearTimeout(watchdog);finish();}
})();
