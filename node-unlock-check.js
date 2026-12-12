/*
 * Quantumult X · 节点解锁检测 v0.1.5 (不支持格式统一)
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
  let finished = false, notice = '';
  const completed = ORDER.map(() => false);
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
    // Presentation only: failed or inconclusive probes are shown as not supported.
    // This does not establish that the service is actually blocked.
    if (r.state === 'full') return '完整支持'+f+' 🎉';
    if (r.state === 'partial') return '仅自制剧'+f+' ⚠️';
    if (['yes','probePass','geoPass','login','regionOffer'].includes(r.state)) return '支持'+f+' 🎉';
    return '不支持 🚫';
  }
  function finish() {
    if (finished) return;
    finished = true;
    const sep = '--------------------------------------';
    const lines = ORDER.map((name,i) => '<b>'+html(name)+': </b>'+html(render(rows[i])));
    const body = '<p style="text-align:center;font-family:-apple-system;font-size:large;font-weight:normal">' +
      '<b>落地</b> ➞ '+flag(landing)+'<br>'+(notice?html(notice)+'<br>':'')+sep+'<br><br>'+lines.join('<br><br>')+
      '<br><br>'+sep+'<br><font color="#CD5C5C"><b>节点</b> ➞ '+html(nodeLabel)+'</font></p>';
    $done({title:TITLE,htmlMessage:body});
  }
  function deadline(p, ms) {
    let id;
    return Promise.race([Promise.resolve(p),new Promise((_,reject)=>{id=setTimeout(()=>reject(new Error('TIMEOUT')),ms);})]).finally(()=>clearTimeout(id));
  }
  async function request(url, extra={}) {
    if (finished || !policy) throw new Error('NO_POLICY');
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
  const challenge = r => r.status===429 || /challenge/i.test(r.headers['cf-mitigated']||'') || /<title>\s*(?:just a moment|access denied|attention required)|cf-chl-|captcha-delivery|cloudflare ray id|sorry, you have been blocked|error 1020/i.test(r.body) || (r.status===403 && /cloudflare|web application firewall|request blocked/i.test(r.body));
  const blocked = r => r.status===451 || /unsupported_country(?:_region_territory)?|app-unavailable-in-region|not available in your (?:country|region|location)|forbidden[-_ ]location|region[-_ ]not[-_ ]supported/i.test((r.headers.location||'')+' '+r.body);
  function classifyError(e) { return /timeout|timed out/i.test(String(e && (e.error||e.message)||e)) ? {state:'timeout'} : UNKNOWN; }
  async function safe(fn) {try{return await fn();}catch(e){return classifyError(e);}}
  async function optional(fn) {try{return await fn();}catch(_){return null;}}
  // QX uses JavaScriptCore: do not require browser URL or Node APIs.
  function absoluteLocation(loc, base) {
    if (typeof loc!=='string' || !loc || /[\\\s\x00-\x1f]/.test(loc)) return '';
    const m=/^(https:\/\/[^/]+)(\/[^?#]*)?/i.exec(base); if(!m) return '';
    if (/^[a-z][a-z0-9+.-]*:/i.test(loc)) return loc;
    if (loc.startsWith('//')) return 'https:'+loc;
    if (loc.startsWith('/')) return m[1]+loc;
    if (loc.startsWith('?')) return m[1]+(m[2]||'/')+loc;
    if (loc.startsWith('#')) return '';
    const path=(m[2]||'/').replace(/[^/]*$/,'')+loc;
    const parts=[]; for(const part of path.split('/')) {if(part==='..') parts.pop(); else if(part!=='.') parts.push(part);}
    return m[1]+parts.join('/');
  }
  function host(u){return match(u,/^https:\/\/([a-z0-9.-]+)(?=\/|[?#]|$)/i).toLowerCase();}
  // At most two explicit HTTPS redirects; do not forward cookies or authorization cross-origin.
  async function follow(url, extra={}, allowed=[host(url)], stop=()=>false) {
    const origin=host(url), seen=new Set();
    for(let hop=0;hop<=2;hop++) {
      if(seen.has(url)) return {status:0,body:'',headers:{}};
      seen.add(url); const r=await request(url,extra); r.url=url;
      if(![301,302,303,307,308].includes(r.status) || stop(r) || hop===2) return r;
      const next=absoluteLocation(r.headers.location,url);
      if(!allowed.includes(host(next)) || (host(next)!==origin && (extra.headers?.Cookie || extra.headers?.Authorization))) return r;
      url=next;
    }
  }
  async function resolvePolicy() {
    const fail=()=>{notice='策略解析失败';nodeLabel=selected||'未知 ❓';return false;};
    const reject=()=>{notice='当前策略为 reject，已跳过探测';nodeLabel='reject';return false;};
    if(!selected) return fail();
    if(/^reject(?:-drop|-tinymp4|-img|-200)?$/i.test(selected)) return reject();
    if(/^direct$/i.test(selected)) return true;
    const s=await optional(()=>deadline($configuration.sendMessage({action:'get_policy_state'}),1500));
    const dict=s&&!s.error&&s.ret&&typeof s.ret==='object'?s.ret:null;
    let leaf=selected; const seen=new Set();
    if(dict) {
      for(let depth=0;Object.prototype.hasOwnProperty.call(dict,leaf);depth++) {
        if(depth>=16||seen.has(leaf)) return fail(); seen.add(leaf);
        const chain=dict[leaf];
        if(!Array.isArray(chain)||chain.length<2||chain[0]!==leaf||chain.some(x=>typeof x!=='string'||!x)||new Set(chain).size!==chain.length) return fail();
        leaf=chain[chain.length-1];
      }
    }
    if(/^reject(?:-drop|-tinymp4|-img|-200)?$/i.test(leaf)) return reject();
    if(!/^direct$/i.test(leaf)) {
      const d=await optional(()=>deadline($configuration.sendMessage({action:'get_server_description',content:leaf}),1500));
      if(!(d&&!d.error&&d.ret&&typeof d.ret[leaf]==='string'&&d.ret[leaf])) return fail();
    }
    policy=leaf;nodeLabel=leaf;return true;
  }
  async function exitCountry() {
    const r=await optional(()=>request('https://www.cloudflare.com/cdn-cgi/trace'));
    if (r && trace(r)) return trace(r);
    const alt=await request('https://ipinfo.io/json');
    const data=json(alt.body);
    return ok(alt) && data && data.ip ? country(data.country) : '';
  }
  const pageHeaders={Accept:'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'};
  const webHeaders={Accept:'application/json','Content-Type':'application/json',Origin:'https://platform.openai.com',Referer:'https://platform.openai.com/'};
  async function chatGPT() {
    // Cloudflare trace is edge geography, not account or service region.
    const [web,ios,t]=await Promise.all([
      safe(()=>request('https://api.openai.com/compliance/cookie_requirements',{headers:webHeaders})),
      optional(()=>request('https://ios.chat.openai.com/')),
      optional(()=>request('https://chatgpt.com/cdn-cgi/trace'))
    ]);
    const c=t?trace(t):'';
    const webValid=!web.state&&!challenge(web);
    const iosValid=ios&&!challenge(ios);
    const webNo=webValid&&blocked(web), iosNo=iosValid&&blocked(ios);
    const isp=ios&&/disallowed[ _-]isp|unsupported[ _-]isp|disable (?:your )?vpn|vpn or proxy/i.test(ios.body);
    const data=webValid?json(web.body):null;
    const webPass=webValid&&ok(web)&&data&&!data.error&&(typeof data.required==='boolean'||typeof data.cookie_required==='boolean'||typeof data.cookie_consent_required==='boolean');
    // Anonymous API response/known iOS placeholder can only establish reachability.
    const iosPass=iosValid&&!isp&&!iosNo&&(ok(ios)||([401,403].includes(ios.status)&&/request (?:is )?not allowed|authentication required|unauthorized|missing (?:authentication|authorization)/i.test(ios.body)));
    const iosStandard=iosValid&&!isp&&!iosNo&&ios.status===403&&/request is not allowed\. please try again later\./i.test(ios.body);
    // Two anonymous probe signatures; not proof of authenticated chat.
    if(webPass&&iosStandard) return result('probePass',c);
    if(webPass&&(isp||iosNo)) return result('web',c);
    if(webNo&&!iosPass) return result('no',c);
    if(webPass||iosPass) return result('reachable',c);
    if((!web.state&&challenge(web))||(ios&&challenge(ios))) return result('waf',c);
    if(web.state==='timeout'&&!ios) return {state:'timeout'};
    return result('unknown',c);
  }
  async function gemini() {
    // Anonymous web eligibility signals; not proof of authenticated chat.
    // Positive-only subset of Google's published Gemini web availability.
    const known=new Set('JP US SG KR TW HK MO GB DE FR CA AU NZ NL SE CH IT ES IN TH VN MY ID PH AE BR MX ZA IE FI NO DK PL PT AT BE CZ GR TR IL'.split(' '));
    const urls=['https://gemini.google.com/','https://gemini.google.com/app?hl=en'];
    const redirect=r=>[301,302,303,307,308].includes(r.status)?absoluteLocation(r.headers.location,r.url||urls[0]):'';
    const deny=r=>blocked(r)||/^(?:https:\/\/gemini\.google\.com)?\/[^?#]*\bno_access(?:[/?#]|$)/i.test(r.headers.location||'')||/45631641\s*,\s*null\s*,\s*false/.test(r.body)||/gemini (?:isn't|is not|isn’t) available|gemini is not supported in your (?:country|region)/i.test(r.body);
    const googleWall=r=>{
      const u=redirect(r), h=host(u);
      return ((h==='google.com'||h==='www.google.com'||h==='gemini.google.com')&&/^https:\/\/[^/]+\/sorry(?:[/?#]|$)/i.test(u))||h==='consent.google.com'||h==='consent.youtube.com';
    };
    function loginRedirect(r) {
      const u=redirect(r);
      if(host(u)!=='accounts.google.com'||!/^https:\/\/accounts\.google\.com\/(?:ServiceLogin|v3\/signin\/identifier|signin\/v2\/identifier|signin|AccountChooser)(?:[/?#]|$)/i.test(u)) return false;
      // Only recognize a Google sign-in transition explicitly returning to Gemini.
      // No authentication request, cookies, query values or credentials are retained.
      const raw=match(u,/[?&]continue=([^&#]+)/i);
      let target='';try{target=decodeURIComponent(raw);}catch(_){}
      return host(target)==='gemini.google.com'&&/^https:\/\/gemini\.google\.com(?:[/?#]|$)/i.test(target)&&!/\bno_access(?:[/?#]|$)/i.test(target);
    }
    const probes=await Promise.all(urls.map(u=>safe(()=>follow(u,{headers:pageHeaders},['gemini.google.com'],x=>deny(x)||challenge(x)||googleWall(x)||loginRedirect(x)))));
    if(probes.every(r=>r.state==='timeout')) return {state:'timeout'};
    const evidence=probes.map(r=>{
      if(r.state) return {};
      const c=country(match(r.body,/\,\s*2,\s*1,\s*200,\s*"([A-Z]{3})"/));
      if(deny(r)) return {c,no:true};
      if(challenge(r)||googleWall(r)) return {c,waf:true};
      const yes=ok(r)&&/45631641\s*,\s*null\s*,\s*true/.test(r.body);
      const page=ok(r)&&/gemini/i.test(r.body)&&!!c&&known.has(c);
      const login=loginRedirect(r);
      return {c,yes,page,login};
    });
    const regions=[...new Set(evidence.map(x=>x.c).filter(Boolean))];
    const c=regions.length===1?regions[0]:'';
    const positive=evidence.some(x=>x.yes||x.page||x.login);
    // Explicit denial and contradictory regional readings must not become positive.
    if(evidence.some(x=>x.no)) return result(positive?'conflict':'no',c);
    if(regions.length>1) return result('conflict');
    if(evidence.some(x=>x.yes||x.page)) return result('geoPass',c);
    // A verified Gemini-targeted login is a weaker positive network signal.
    // Do not let it override a challenge or a recognized but unlisted service region.
    if(evidence.some(x=>x.waf)) return result('waf',c);
    if(evidence.some(x=>x.login)&&(!c||known.has(c))) return result('login',c);
    return result('unrecognized',c);
  }
  async function claude() {
    const stop=x=>blocked(x)||challenge(x)||/^(?:https:\/\/claude\.ai)?\/(?:login|sign-in)(?:[/?#]|$)/i.test(x.headers.location||'');
    const [r,t]=await Promise.all([safe(()=>follow('https://claude.ai/',{headers:pageHeaders},['claude.ai'],stop)),optional(()=>request('https://claude.ai/cdn-cgi/trace'))]);
    const c=t?trace(t):'';
    const denied=x=>!x.state&&!challenge(x)&&blocked(x);
    const good=x=>!x.state&&!challenge(x)&&!blocked(x)&&ok(x)&&/Claude/i.test(x.body)&&/log in|sign up|sign in|continue with google/i.test(x.body);
    if(denied(r)) return result('no',c);
    if(good(r)) return result('login',c);
    const alt=await safe(()=>follow('https://claude.ai/login',{headers:pageHeaders},['claude.ai'],stop));
    if(denied(alt)) return result('no',c);
    // A real login page is a positive anonymous network signal, not authenticated chat.
    if(good(alt)) return result('login',c);
    if((!r.state&&challenge(r))||(!alt.state&&challenge(alt))) return result('waf',c);
    if(r.state==='timeout'&&alt.state==='timeout') return {state:'timeout'};
    return result('unrecognized',c);
  }
  function netflixCountry(url) {
    return country(match(url||'',/netflix\.com\/(?:[a-z]{2}-)?([a-z]{2})\/title\//i));
  }
  function netflixProbe(r) {
    if (!r || r.state || challenge(r)) return {};
    const data=json(r.body);
    const rc=data?.requestCountry?.id||match(r.body,/"requestCountry"\s*:\s*\{[^{}]*?"id"\s*:\s*"([A-Z]{2})"/);
    const allow=data?.requestCountry?.status||match(r.body,/"requestCountry"\s*:\s*\{[^{}]*?"status"\s*:\s*"([A-Z_]+)"/);
    const c=country(rc)||netflixCountry(r.headers['x-originating-url'])||netflixCountry(r.url);
    const available=typeof data?.metaData?.isAvailable==='boolean'?String(data.metaData.isAvailable):match(r.body,/"metaData"\s*:\s*\{[^{}]*?"isAvailable"\s*:\s*(true|false)/);
    if (blocked(r)||allow==='DENY'||/NSEZ-403/i.test(r.body)) return {no:true,c};
    if (ok(r)&&available==='true') return {yes:true,c};
    if (r.status===404||available==='false') return {missing:true,c};
    return {c};
  }
  async function netflix() {
    const ids=['80057281','70143836','81280792'];
    const raw=await Promise.all(ids.map(id=>safe(()=>follow('https://www.netflix.com/title/'+id,{},['www.netflix.com'],r=>blocked(r)||challenge(r)))));
    if(raw.every(r=>r.state==='timeout')) return {state:'timeout'};
    const p=raw.map(netflixProbe), c=p.find(x=>x.c)?.c;
    // Two licensed samples are evidence for sampled catalog only, not the whole catalog.
    if(p.slice(1).every(x=>x.yes)) return result('full',p[1].c||p[2].c);
    if(p.every(x=>x.no)) return result('no',c);
    if(p[0].yes&&p.slice(1).every(x=>x.missing)) return result('partial',p[0].c);
    if(p.some(x=>x.yes)) return result('sample',p.find(x=>x.yes).c);
    return result('unknown',c);
  }
  async function disney() {
    // Public browser application identifier, not a user/account token. The response is never logged or persisted.
    const r=await request('https://disney.api.edge.bamgrid.com/graph/v1/device/graphql',{
      method:'POST',headers:{'Content-Type':'application/json','Authorization':'ZGlzbmV5JmJyb3dzZXImMS4wLjA.Cu56AgSfBTDag5NiRA81oLHkDZfu5L3CKadnefEAY84'},
      body:JSON.stringify({query:'mutation registerDevice($input: RegisterDeviceInput!) { registerDevice(registerDevice: $input) { grant { grantType assertion } } }',variables:{input:{applicationRuntime:'chrome',attributes:{browserName:'chrome',browserVersion:'131.0.0.0',manufacturer:'apple',model:null,operatingSystem:'macintosh',operatingSystemVersion:'10.15.7',osDeviceIds:[]},deviceFamily:'browser',deviceLanguage:'en',deviceProfile:'macosx'}}})
    });
    const data=json(r.body), errors=Array.isArray(data?.errors)?data.errors:[];
    const errorText=errors.map(e=>[e?.message,e?.code,e?.extensions?.code,e?.extensions?.errorCode].join(' ')).join(' ');
    const session=data?.extensions?.sdk?.session;
    const c=country(session?.location?.countryCode);
    if(challenge(r)||r.status===403&&!blocked(r)&&!/unsupported[-_ ]location|location[-_ ]not[-_ ]supported|region[-_ ]not[-_ ]supported/i.test(errorText)) return result('waf',c);
    const home=await optional(()=>follow('https://www.disneyplus.com/',{},['www.disneyplus.com','disneyplus.com'],x=>blocked(x)||challenge(x)||/hotstar/i.test(x.headers.location||'')));
    const hot=home&&/(?:^https:\/\/)(?:[a-z0-9-]+\.)*(?:hotstar\.com|jiohotstar\.com)(?:[/?#]|$)/i.test(home.headers.location||'');
    if(hot) return result('hotstar',c);
    const geoError=/unsupported[-_ ](?:location|country|region)|location[-_ ]not[-_ ]supported|region[-_ ]not[-_ ]supported|not available in your (?:country|region|location)|forbidden[-_ ]location/i.test(errorText);
    if(blocked(r)||geoError||session?.inSupportedLocation===false) return result('no',c);
    if(home&&!challenge(home)&&blocked(home)) return result('no',c);
    if(ok(r)&&!errors.length&&session?.inSupportedLocation===true) {
      if(!home||challenge(home)||!ok(home)||c==='IN') return result('reachable',c);
      return result('yes',c);
    }
    return result('unknown',c);
  }
  async function youtube() {
    // Static anonymous consent preference only; no visitor ID or account cookie.
    const cookie='SOCS=CAISOAgDEitib3FfaWRlbnRpdHlmcm9udGVuZHVpc2VydmVyXzIwMjQwNTI2LjAxX3AwGgV6aC1DTiACGgYIgMnpsgY';
    const china=r=>/^(?:https:)?\/\/(?:[a-z0-9-]+\.)*google\.cn(?:[/?#]|$)/i.test(r.headers.location||'');
    const r=await follow('https://www.youtube.com/premium?hl=en',{headers:{...pageHeaders,Cookie:cookie}},['www.youtube.com'],x=>china(x)||blocked(x)||challenge(x));
    if(china(r)) return result('no','CN');
    if(challenge(r)) return result('waf');
    const c=country(match(r.body,/"(?:INNERTUBE_CONTEXT_GL|GL|countryCode|country_code)"\s*:\s*"([A-Z]{2})"/));
    if(blocked(r)||/premium is not available in your country/i.test(r.body)) return result('no',c);
    if(/consent\.youtube\.com|consent\.google\.com/i.test(r.headers.location||'')||/<title>[^<]*before you continue/i.test(r.body)) return result('consent',c);
    // Require a region and multiple independent page signals; no checkout/account claim.
    if(ok(r)&&c&&/youtube\s*premium/i.test(r.body)&&/ad.free/i.test(r.body)&&((/get youtube premium|try (?:it )?free|start (?:your )?(?:free )?trial/i.test(r.body)&&/"(?:offerId|purchaseButtonRenderer)"\s*:/.test(r.body))||/"browseId"\s*:\s*"SPunlimited"/i.test(r.body))) return result('geoPass',c);
    return result('unrecognized',c);
  }
  async function tiktok() {
    const r=await follow('https://www.tiktok.com/',{headers:pageHeaders},['www.tiktok.com','tiktok.com'],x=>blocked(x)||challenge(x));
    if(challenge(r)||/secsdk[^"'<>\s]*\/(?:verify|captcha)|captcha_verify|verifycenter|<title>[^<]*security verification|captcha-verify-container/i.test(r.body)) return result('waf');
    if(blocked(r)) return NO;
    const data=json(match(r.body,/<script[^>]*id=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>([\s\S]*?)<\/script>/i));
    const c=country(data?.__DEFAULT_SCOPE__?.['webapp.app-context']?.region);
    if(ok(r)&&['HK','CN','IN'].includes(c)) return result('restricted',c);
    if(ok(r)&&c==='RU') return result('restricted',c); // new content/live restricted, not a total shutdown
    const scope=data?.__DEFAULT_SCOPE__;
    const hasVideo=Object.values(scope||{}).some(x=>Array.isArray(x?.itemList)&&x.itemList.some(i=>i?.id&&i?.video));
    if(ok(r)&&c&&hasVideo) return result('probePass',c);
    // An independent public video sample is supplementary evidence, not playback.
    const video='https://www.tiktok.com/@scout2015/video/6718335390845095173';
    const [page,embed]=await Promise.all([
      safe(()=>follow(video,{headers:pageHeaders},['www.tiktok.com','tiktok.com'],x=>blocked(x)||challenge(x))),
      safe(()=>request('https://www.tiktok.com/oembed?url='+encodeURIComponent(video),{headers:{Accept:'application/json'}}))
    ]);
    const item=json(match(page.body||'',/<script[^>]*id=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>([\s\S]*?)<\/script>/i))?.__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct;
    const e=json(embed.body||'');
    const clean=x=>!x.state&&ok(x)&&!challenge(x)&&!blocked(x)&&!/captcha_verify|verifycenter|captcha-verify-container/i.test(x.body);
    const pagePass=clean(page)&&item?.id==='6718335390845095173'&&!!item?.video;
    const embedPass=clean(embed)&&e?.type==='video'&&e?.provider_name==='TikTok'&&typeof e?.html==='string'&&e.html.includes('6718335390845095173');
    if(c&&ok(r)&&pagePass&&embedPass) return result('probePass',c);
    return result('noContent',c);
  }
  const watchdog=setTimeout(()=>{completed.forEach((done,i)=>{if(!done)rows[i]={state:'timeout'};});finish();},20000);
  try {
    if (!(await resolvePolicy())) return;
    const jobs=[chatGPT,gemini,claude,netflix,disney,youtube,tiktok];
    await Promise.all([
      safe(async()=>{landing=await exitCountry();return UNKNOWN;}),
      ...jobs.map((job,i)=>safe(job).then(r=>{if(!finished){rows[i]=r;completed[i]=true;}}))
    ]);
  } catch (_) {} finally {clearTimeout(watchdog);finish();}
})();
