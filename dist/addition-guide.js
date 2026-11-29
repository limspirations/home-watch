/* Home Watch — GPT 등록 및 카드 표시 보완 v20261129-r5.1 (호가 출처 확대 · 자료 보존) */
(function(){
 'use strict';
 const byId=id=>document.getElementById(id),dialog=byId('additionmanual'),app=window.homeWatch;
 const normalize=s=>String(s).normalize('NFKC').replace(/\s|[·ㆍ,()\-]/g,'').replace(/^동탄/,'').toLowerCase();
 const str=(v,max=300)=>typeof v==='string'?v.trim().slice(0,max):'';
 const positive=v=>typeof v==='number'&&Number.isFinite(v)&&v>0&&v<1000;
 const todayISO=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());return ['year','month','day'].map(k=>p.find(x=>x.type===k).value).join('-')};
 const dateOK=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v&&v<=todayISO();
 const link=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return''}};
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const money=v=>Number.isFinite(v)?v.toLocaleString('ko-KR',{maximumFractionDigits:4})+'억':'—';
 function buildPrompt(){
  const candidate=byId('manualcandidate').value.trim()||'[아파트 단지명]',repo=byId('manualrepo').value.trim();
  return `다음 아파트 한 단지의 부동산 정보를 웹에서 심층 조사해 줘.

대상: ${candidate}${repo?' (참고 사이트: '+repo+')':''}

1. 단지명, 도로명주소, 법정동, 지역, 실제 전용면적을 확인해. 지역은 실제 주소 기준으로 분류해. 동탄구는 모두 동탄, 기흥구는 모두 기흥, 수원시 영통구 이의동·하동은 모두 광교로 분류해. 특히 도로명주소에는 법정동이 생략되기 쉬우므로 실제 확인한 법정동을 주소 끝 괄호에 함께 적어(예: 도로명주소 (이의동)). 법정동을 추정하지 마. 다른 지역은 기존 생활권 분류를 유지해. 과거 명칭, 주소, 단지번호로도 재검색해. 전용 84㎡급(80㎡ 초과~85㎡ 이하)을 우선하고 없으면 가장 가까운 실제 전용면적을 선택해. 최근 거래와 연평균은 동일 평형군으로 집계하며 다른 평형, 전세, 월세, 분양권은 제외해. 단지 전체의 실제 용적률(%)을 건축물대장, 공식 단지정보, 네이버·KB·호갱노노 단지 상세정보 등에서 직접 확인하고 출처 URL을 별도로 적어. 건폐율, 법정 상한 용적률, 재건축 계획 용적률과 혼동하지 마. 확인 불가 시 미확인으로 표시해.
2. 최저 매매 호가는 네이버 부동산 직접 확인을 우선하되, 접근 실패 시 새집다오·호갱노노·아실·이실장·KB 개별 매물 등에서 실제 정상 매매 개별 매물을 찾아 해당 평형군의 확인 가능한 최저 호가를 기록해. 네이버 기반 재게시와 다른 사이트 자체 매물을 구분하고 실제 출처 URL, 매물 수집/확인일, 면적, 동, 층/전체층, 방향, 특징을 적어. 오래된 수집본이면 마지막 확인일과 현재 유효 여부 미확인을 밝혀. 날짜를 모르면 미확인으로 두고 조사일로 대체하지 마. KB 매물평균가는 KB 직접 조회 우선, 명시적으로 KB 매물평균가를 인용한 자료가 있으면 원자료와 재게시를 구분해 별도 기록해. KB 일반평균시세·상하위시세 및 타 사이트 평균호가는 별도 참고 가격에 기록하고 매물평균가로 혼용하지 마. 같은 단지/면적이 확인된 매물만 대표 호가로 사용해.
3. 국토교통부 실거래가 공개시스템, 호갱노노, 아실, 부동산지인, KB, 네이버, 집품 및 실거래 전문 사이트를 순차적으로 확인해. 계약 취소 및 중복을 제외한 정상 매매 최근 10건을 계약일 최신순으로 확보해. 동일 날짜·가격만으로 별개 거래를 삭제하지 마. 각 거래의 정확한 면적을 확인해.
4. 최우선: 현재 연도 포함 최근 10개 연도 전체 정상 거래를 확보해 연도별 산술평균(거래금액 합계/거래건수)과 건수를 계산해. 최근 10건 제한은 집계에 적용하지 마. 연평균 직접 제공 자료가 없으면 개별 거래로 계산해. 월평균을 이용한다면 거래건수 가중평균만 허용하고 반올림 한계를 밝혀. 중앙값, 호가, 시세를 평균 실거래로 대체하지 마. 일부 거래만 확보한 연도는 확인된 거래의 부분평균과 건수 또는 확인된 건수만 기록하고 부분 집계라고 표시해. 평균만 확인된 경우 건수만 미확인으로 적어. 실제 거래가 없다고 확인한 연도는 가격 미확인 / 0건으로 구분해. 전체 평균과 부분 평균을 섞지 마. 현재 연도는 조사일까지 누적 기준. 거래가 없는 연도는 0원으로 기록하거나 추정하지 마.
5. 검색 실패 시 단지명+84㎡+매매, 단지명+실거래가, 연도별 검색, 주소, 과거 명칭 및 사이트별 검색으로 재시도해. 가격 한두 건만 확인하고 종료하지 마. 실제 페이지를 직접 열어 면적과 거래를 검증해. 확인되지 않은 값과 URL은 생성하지 마. 같은 항목은 가능한 동일 출처를 사용하고 다른 출처는 각 행 끝에 URL을 붙여. 모든 가격은 억원 단위, 필요시 소수점 넷째 자리까지 표시해.
6. GPT 종합 검토: 2028년 전후 실거주 매수 및 3~5년 보유 후 상급지 갈아타기를 고려하는 맞벌이 부부 관점에서 평가해. 현재 호가와 최근 거래 차이, 10년 평균 추세, 과거 최고가, 거래량, 인근 유사 단지 가격을 비교해. 역 실제 도보 거리, 삼성전자 화성·기흥캠퍼스 출퇴근 및 통근버스, 학군·학원가·상권·병원, 준공·세대수·주차·관리·신축 경쟁력·정비사업, 철도·도시개발·산업단지·신규 입주 물량, 호재 선반영·개통 지연, 하락장 방어력과 환금성을 검토해. 확정 사업/추진 중/계획을 구분하고 사실과 의견을 분리해. 상승을 단정하지 말고 위험 요인도 명시해. 가격 경쟁력, 교통 및 직주근접, 실거주 만족도, 단지 경쟁력, 미래 자산가치, 하락장 방어력, 환금성, 상급지 갈아타기 적합성을 각각 10점 만점으로 평가해. 근거 부족 항목은 평가 보류, 모든 항목 평가 시에만 80점 총점 및 100점 환산점수 표시해. 금융전문가 자문이 아닌 참고 의견임을 밝혀.
7. 조사 메모와 검토 메모는 반드시 별도 항목으로 출력해. 조사 메모에는 실제 집계 면적 범위, 자료 누락, 부분 집계, 출처 및 확인 한계만 간략하게 기록해. 검토 메모에는 [가격 분석] [입지 분석] [핵심 장점] [핵심 단점] [미래 가치] [환금성] [GPT 평가] [평가 점수] [추가 확인 사항] [추가 출처]를 포함해 500~1,000자로 작성해. GPT 의견 및 점수는 조사 메모에 절대 넣지 마. 검토 메모는 사이트의 수정·저장 가능한 검토 메모 입력란에 들어갈 데이터야.
8. 제출 전 단지·주소·면적, 가격 구분, 최근 거래와 10개년 집계, 실제 URL을 검증해. 가격과 출처를 최대한 찾아. 일부 항목의 날짜, 면적, 출처, 건수 중 하나라도 빠져 있더라도 확보한 나머지 데이터는 반드시 기록하고 확인이 부족한 부분만 표시해. 모든 가격을 찾지 못해도 단지 정보와 검토 메모를 반환해. 확인되지 않은 가격이나 날짜는 생성하지 마.

최종 출력은 아래 항목명을 그대로 사용한 일반 텍스트만 작성해. 표, 마크다운 링크, 인용 배지, 번호 목록, JSON, 코드 블록, GitHub 변경, 파일 생성은 하지 마. 각 항목은 한 줄, 거래는 세미콜론, 값은 슬래시로 구분해. 출처가 여러 개라면 반드시 모든 거래와 연도 행 맨 끝에 각자의 정확한 URL을 붙여. 예: 연도 / 가격억 / 거래건수건 / URL. 출처가 하나이면 출처 항목에만 써도 돼. 연평균은 전체/부분 집계 여부를 함께 표시해. 평균 미확인이나 건수만 확인된 연도도 기록해. 추가 자료와 출처는 참고 가격 또는 조사 메모에 빠짐없이 남겨. 검토 메모는 최대 1,500자, 수동 입력용 투자 목적은 출력하지 마. 아래 형식의 예시를 실제 데이터로 쓰지 마. 최근 실거래의 면적은 확인된 실제 숫자로 각 거래 뒤에 추가해.
단지명: 실제 이름
지역: 동탄/광교/기흥/수원 중 해당 지역 한 곳 (동탄구=동탄, 기흥구=기흥, 영통구 이의동·하동=광교; 그 외 지역은 대표 지역명 하나만)
주소: 실제 도로명주소 (확인한 법정동)
전용면적: 대표 실제 숫자㎡ (연평균 평형군은 조사 메모에 기록)
용적률: 실제 숫자%
용적률 출처: 직접 확인한 URL
최저 매매 호가: 가격억 / YYYY-MM-DD / 실제 전용면적㎡
호가 출처: URL (실제 제공 사이트)
호가 매물 특징: 동 / 층 / 방향 및 특징
KB 매물평균가: 가격억 / YYYY-MM-DD / 실제 전용면적㎡
KB 출처: URL
참고 가격: 지표명 / 가격억 / 날짜 / 면적 / URL (일반시세, 타 사이트 평균호가, 조건 미확인 가격 등)
최근 실거래: YYYY-MM-DD / 가격억 / 층 / 전용면적㎡; 추가 거래
실거래 출처: URL
연평균 실거래: 연도 / 가격억 / 거래건수건 / 전체 또는 부분 집계; 추가 연도
연평균 출처: URL
조사 메모: 확인 한계 및 실제 집계 면적 범위
검토 메모: GPT 종합 의견 및 평가 점수`;
 }
 // Preserve existing board data. A report supplies exactly one new candidate.
 function parseText(raw,purpose='',memo=''){
  let input=String(raw??'').replace(/^\uFEFF/,'').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/\r\n?/g,'\n').replace(/\*\*/g,'').replace(/`/g,'').trim();
  input=input.replace(/\\+[ \t]*(?=\n|$)/g,'');
  if(!input||input.length>50000)throw Error('GPT 조사 답변을 붙여 넣어 주세요.');
  const fields=new Map(),aliases={'아파트명':'단지명','아파트 이름':'단지명','전용 면적':'전용면적','용적률 링크':'용적률 출처','KB 매물 평균가':'KB 매물평균가','최저 매매 호가':'네이버 호가','최저 호가':'네이버 호가','호가 출처':'네이버 출처','호가 매물 특징':'네이버 매물 특징','네이버 링크':'네이버 출처','KB 링크':'KB 출처','실거래 링크':'실거래 출처','연평균 링크':'연평균 출처','메모':'조사 메모','GPT 검토 메모':'검토 메모','검토메모':'검토 메모','조사메모':'조사 메모'};
  const labels=['단지명','지역','주소','전용면적','용적률','용적률 출처','네이버 호가','네이버 출처','네이버 매물 특징','KB 매물평균가','KB 출처','참고 가격','최근 실거래','실거래 출처','연평균 실거래','연평균 출처','조사 메모','검토 메모'];
  // Accept collapsed clipboard line breaks, but do not split labels inside a memo.
  const labelPattern=[...labels,...Object.keys(aliases).filter(k=>k!=='메모')].sort((a,b)=>b.length-a.length).join('|');
  const cut=input.search(/(?:^|\s)(?:조사 메모|조사메모|검토 메모|검토메모)\s*[:：]/);
  const head=cut<0?input:input.slice(0,cut),tail=cut<0?'':input.slice(cut);
  input=head.replace(new RegExp('([^\\n])\\s+('+labelPattern+')\\s*[:：]','g'),'$1\n$2:')+(tail?'\n'+tail.trim().replace(/(?:^|[ \t]+)(검토 메모|검토메모|GPT 검토 메모)\s*[:：]/,'\n$1:'):'');
  let active='';
  for(let line of input.split('\n')){
   line=line.trim().replace(/^\s*(?:[-•*]|\d+[.)])\s+/,'');if(!line)continue;
   const m=line.match(/^([^:：]{1,25})[:：]\s*(.*)$/),label=m&&(aliases[m[1].trim()]||m[1].trim());
   if(label&&labels.includes(label)){
    if(label==='단지명'&&fields.has(label))throw Error('한 번에 한 단지만 조사해 주세요.');
    active=label;fields.set(label,(fields.get(label)?fields.get(label)+'; ':'')+m[2].trim());
   }else if(active){
    if(/^(조사 메모|검토 메모)$/.test(active))fields.set(active,[fields.get(active),line].filter(Boolean).join('\n'));
    else if(/^(최근 실거래|연평균 실거래)$/.test(active)&&/^\d{4}/.test(line))fields.set(active,[fields.get(active),line].filter(Boolean).join('; '));
    else if(/출처$/.test(active)&&/^https?:\/\//i.test(line))fields.set(active,[fields.get(active),line].filter(Boolean).join('; '));
   }
  }
  const value=k=>(fields.get(k)||'').trim(),missing=v=>!v||/^(?:미확인|미확보|없음|자료 없음|확인 불가|해당 없음|[-—–])(?:\s|$|[.(])/.test(v);
  const urlsOf=v=>[...String(v).matchAll(/https?:\/\/[^\s<>\[\]"|;；]+/gi)].map(m=>link(m[0].replace(/[.,;]+$/,''))).filter(Boolean);
  const numberPrice=v=>{const x=String(v).replace(/,/g,'');let m=x.match(/(\d+(?:\.\d+)?)\s*억(?:\s*(\d+(?:\.\d+)?)\s*만(?:원)?)?/);return m?Number(m[1])+Number(m[2]||0)/10000:NaN;};
  const name=value('단지명'),rawRegion=value('지역'),address=value('주소'),region=app.resolveRegion?.(address,rawRegion)||(/동\s*탄\s*구/.test(rawRegion+' '+address)?'동탄':(/^(동탄|광교|기흥|수원)(?:$|[\s(·/]|구|[12]신도시|신도시)/.exec(rawRegion)?.[1]||rawRegion)),areaMatch=value('전용면적').match(/\d+(?:\.\d+)?/),area=areaMatch?Number(areaMatch[0]):null;
  if(missing(name))throw Error('단지명이 필요해요. GPT 답변 전체를 붙여 넣어 주세요.');
  
  const existing=app.getData(),previous=existing.find(a=>normalize(a.name)===normalize(name));
  if(previous&&positive(previous.area)&&positive(area)&&!(previous.area>80&&previous.area<=85&&area>80&&area<=85)&&Math.abs(previous.area-area)>.01)throw Error('기존 등록 평형과 다릅니다. 같은 평형의 조사 답변으로 갱신해 주세요.');
  const warnings=[],partial=[],yearNow=Number(todayISO().slice(0,4));
  const farText=value('용적률'),farMatch=farText.match(/^\s*(\d[\d,]*(?:\.\d+)?)\s*%\s*(?:$|\/\s*https?:\/\/)/i),farNumber=farMatch?Number(farMatch[1].replace(/,/g,'')):null;
  const farUrl=urlsOf(value('용적률 출처'))[0]||urlsOf(farText)[0]||'';
  const far=validFar(farNumber)?farNumber:null;
  if(!missing(farText)&&far===null)warnings.push('용적률 미확인: 실제 수치 또는 출처 URL 확인 필요');
  const rows=(key,sourceKey,kind)=>{
   const v=value(key);if(!v)return [];
   const sourceText=value(sourceKey),sources=[...new Set(urlsOf(sourceText))],fallback=sources.length===1?sources[0]:'';
   // Older GPT replies sometimes annotate the source with an explicit year range.
   // Only use the source when exactly one annotation covers the row's year.
   const byYear=y=>{if(kind!=='annual'||!Number.isInteger(y))return '';const matches=sourceText.split(/;|；|\n/).flatMap(part=>{const u=urlsOf(part);if(u.length!==1)return [];const note=part.replace(/https?:\/\/[^\s<>\[\]"|;；]+/gi,'');const ranges=[...note.matchAll(/(20\d{2})\s*(?:년\s*)?(?:[~～–—-]|부터)\s*(20\d{2})/g)];const inRange=ranges.some(m=>y>=Number(m[1])&&y<=Number(m[2]));const withoutRanges=note.replace(/(20\d{2})\s*(?:년\s*)?(?:[~～–—-]|부터)\s*(20\d{2})/g,'');const singles=[...withoutRanges.matchAll(/\b20\d{2}\b/g)].map(m=>Number(m[0]));return inRange||singles.includes(y)?u:[];});const unique=[...new Set(matches)];return unique.length===1?unique[0]:'';};
   const records=v.split(/;|；/).map(row=>row.trim()).filter(r=>r&&!/^(미확인|미확보|없음|자료 없음|확인 불가|해당 없음|[-—–])$/.test(r)).flatMap(row=>{
    const date=row.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0],year=Number(row.match(/(?:^|\s)(\d{4})(?:년|\s|\/|$)/)?.[1]),price=numberPrice(row),url=urlsOf(row)[0]||fallback||byYear(year),host=url?new URL(url).hostname:'';
    const areaFound=row.match(/(\d+(?:\.\d+)?)\s*㎡/),rowArea=areaFound?Number(areaFound[1]):area;
    const effectiveArea=areaFound?rowArea:(positive(area)?area:previous?.area??null);
    const selectedArea=positive(area)?area:previous?.area;
    const areaOK=positive(effectiveArea)&&positive(selectedArea)&&(selectedArea>80&&selectedArea<=85?effectiveArea>80&&effectiveArea<=85:Math.abs(effectiveArea-selectedArea)<=.01);
    const issues=[];if(!positive(price))issues.push('가격 미확인');if(!url)issues.push('출처 확인 필요');if(!areaOK)issues.push('평형군 확인 필요');if(!areaFound&&kind!=='annual')issues.push('개별 면적은 보고서 대표 평형 기준');
    if(kind==='annual'){if(!Number.isInteger(year)||year<yearNow-9||year>yearNow)issues.push('연도 확인 필요');if(/부분|일부|표본|불완전/.test(row))issues.push('부분 집계');}
    else if(!dateOK(date))issues.push('날짜 확인 필요');
    if(kind==='kb'&&/일반(?:평균)?시세|상위평균|하위평균|타 사이트 평균/.test(row))issues.push('KB 매물평균가 아님');
    const features=kind==='naver'&&!missing(value('네이버 매물 특징'))?value('네이버 매물 특징'):'';
    const floorRe=/(?:저|중|고|\d+)\s*(?:\/\s*\d+\s*)?층/;
    const countMatch=row.match(/(\d[\d,]*)\s*건/),count=countMatch?Number(countMatch[1].replace(/,/g,'')):null;
    const label=kind==='naver'?(/(^|\.)naver\.com$/.test(host)?'최저 매매 호가 · 네이버':'최저 매매 호가 · '+(host||'출처 미확인')):kind==='kb'?(/(^|\.)kbland\.kr$/.test(host)?'KB 매물평균가':'KB 매물평균가 · 재게시 '+(host||'출처 미확인')):'매매 실거래가';
    const record={date:dateOK(date)?date:null,year:Number.isInteger(year)?year:null,price:positive(price)?price:null,count,area:effectiveArea,url,label,floor:row.match(floorRe)?.[0]||features.match(floorRe)?.[0]||'',building:row.match(/\d+\s*동/)?.[0]||features.match(/\d+\s*동/)?.[0]||'',description:str(features,1000),issues,raw:row};
    const blocked=issues.some(i=>i!=='개별 면적은 보고서 대표 평형 기준');
    if(blocked){partial.push({...record,kind,key});warnings.push(key+' 참고 자료 보존: '+issues.join(', '));return [];}
    return [record];
   });
   if(kind==='annual'){
    const groups=new Map();for(const r of records){if(!groups.has(r.year))groups.set(r.year,[]);groups.get(r.year).push(r);}
    return [...groups.values()].flatMap(group=>{if(group.some(r=>r.price!==group[0].price||r.count!==group[0].count)){warnings.push('연평균 실거래: 같은 연도에 서로 다른 값, 참고 자료에 보존');partial.push(...group.map(r=>({...r,kind:'annual',key:'연평균 실거래',issues:['동일 연도 값 불일치']})));return [];}return [group[0]];}).sort((a,b)=>a.year-b.year);
   }
   const sorted=records.sort((a,b)=>a.date.localeCompare(b.date));return sorted;
  };
  const naverAsks=rows('네이버 호가','네이버 출처','naver'),kbAsks=rows('KB 매물평균가','KB 출처','kb'),trades=rows('최근 실거래','실거래 출처','trade'),annual=rows('연평균 실거래','연평균 출처','annual');
  if(value('참고 가격')&&!missing(value('참고 가격')))partial.push({key:'참고 가격',raw:value('참고 가격'),issues:['대표 가격과 별도 보존']});
  const gptMemo=missing(value('검토 메모'))?'':value('검토 메모'),manual=str(memo,2000),combined=manual?(gptMemo?gptMemo+'\n\n[내 메모]\n'+manual:manual):gptMemo;
  const prior=previous?.pasteMarket||{},merge=(old=[],fresh=[],keyFn=r=>JSON.stringify(r))=>{const map=new Map(old.map(r=>[keyFn(r),r]));for(const r of fresh)map.set(keyFn(r),r);return [...map.values()];};
  const rowKey=r=>JSON.stringify([r.date,r.price,r.area,r.url,r.floor,r.building]);
  const dated=(old,fresh)=>merge(old,fresh,rowKey).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const n=dated(prior.naverAsks,naverAsks),k=dated(prior.kbAsks,kbAsks);
  // Preserve identical-looking trades in the original report; use occurrence counts across refreshes.
  const occurrences=rs=>{const seen=new Map();return rs.map(r=>{const key=rowKey(r),i=(seen.get(key)||0)+1;seen.set(key,i);return {...r,occurrence:i};});};
  const t=merge(occurrences(prior.trades||[]),occurrences(trades),r=>rowKey(r)+'#'+r.occurrence).sort((a,b)=>String(a.date).localeCompare(String(b.date)));
  const y=merge(prior.annual,annual,r=>r.year).sort((a,b)=>a.year-b.year);
  const annualConflicts=annual.flatMap(r=>(prior.annual||[]).filter(o=>o.year===r.year&&(o.price!==r.price||o.count!==r.count)).map(o=>({...o,key:'이전 연평균 기록',raw:o.year+' / '+o.price+'억 / '+(o.count??'미확인')+'건 / '+o.url,issues:['갱신 전 기록 보존']})));
  const validReportRows=merge(prior.partial, [...partial,...annualConflicts]);
  const ask=n.length?n.filter(r=>r.date===n.at(-1).date).sort((a,b)=>a.price-b.price)[0]:null;
  const best=ask||k.at(-1)||t.at(-1);
  const oldDisplay=previous?.displayRecord||[...(previous?.history||[])].sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
  // A failed or older refresh never replaces the last displayed quote with a different metric.
  const newIsAsk=best&&(best.label.includes('호가')||best.label.includes('매물평균가'));
  const oldIsAsk=previous&&/호가|매물평균가/.test(previous.kind||'');
  const useNew=best&&(!oldDisplay||(best.date>=oldDisplay.date&&(!oldIsAsk||newIsAsk)&&!(oldIsAsk&&/개별|최저|네이버/.test(previous.kind||'')&&!ask)));
  const display=useNew?{date:best.date,price:best.price,source:best.label,url:best.url}:oldDisplay||null;
  const hist=merge(previous?.history, [...naverAsks,...kbAsks,...trades].map(r=>({date:r.date,price:r.price,source:r.label,url:r.url})),r=>JSON.stringify([r.date,r.price,r.source,r.url])).sort((a,b)=>a.date.localeCompare(b.date));
  const recent=t.at(-1),trade=recent&&(!previous?.trade||recent.date>=previous.trade.date)?{price:recent.price,date:recent.date,floor:recent.floor||'미확인'}:previous?.trade||null;
  const oldMemo=previous?.memo||'',fullMemo=combined&&combined!==oldMemo?(oldMemo&&!oldMemo.includes(combined)?oldMemo+'\n\n[추가 검토 '+todayISO()+']\n'+combined:oldMemo||combined):oldMemo;
  const reports=merge(prior.reports,[{importedAt:todayISO(),text:String(raw??'')}],r=>r.text);
  const current={...previous,id:previous?.id||globalThis.crypto?.randomUUID?.()||'paste-'+Date.now(),name,region:missing(region)?previous?.region||'지역 확인 중':region,address:missing(address)?previous?.address||'':address,area:positive(area)&&area<=500?area:previous?.area??null,far:far??previous?.far??null,farUrl:far!==null?farUrl||(far===previous?.far?previous?.farUrl||'':''):previous?.farUrl||'',purpose:str(purpose,100)||previous?.purpose||'',kind:useNew?best.label:previous?.kind||'가격 확인 중',url:display?.url||previous?.url||'',memo:fullMemo,trade,history:hist,displayRecord:display,referenceHistory:merge(previous?.referenceHistory,kbAsks.map(r=>({date:r.date,price:r.price,kind:r.label,source:r.label,url:r.url})),r=>JSON.stringify([r.date,r.price,r.url])),referenceUrl:k.at(-1)?.url||previous?.referenceUrl||'',areaApprox:previous?.areaApprox||false,pasteMarket:{...prior,naverAsks:n,kbAsks:k,trades:t,annual:y,partial:validReportRows,reports,researchNote:merge([prior.researchNote].filter(Boolean),[value('조사 메모'),...new Set(warnings)].filter(Boolean)).join(' · ')}};
  if(useNew&&ask&&(ask.building||ask.floor||ask.description))current.listing={building:ask.building||'동 미확인',floor:ask.floor||'층 미확인',description:ask.description};
  if(!app.isValid([...existing.filter(a=>a.id!==current.id),current]))throw Error('기존 보드와 합칠 수 없는 데이터예요. 원본 답변은 입력란에 남아 있습니다.');
  return {added:[current],skipped:[],warnings:[...new Set(warnings)],updated:!!previous};
 }
 // Preserve the GitHub main detail renderer for original candidates.
 function chart(series,annual=false){
  const all=series.flatMap(s=>s.rows);if(!all.length)return '<p class="coverage">확인된 자료 없음</p>';
  const xs=all.map(r=>annual?Date.UTC(r.year,0,1):Date.parse(r.date+'T00:00:00Z')),ys=all.map(r=>r.price),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.max(0,Math.min(...ys)-.4),y1=Math.max(...ys)+.4;
  const x=v=>x1===x0?320:58+(v-x0)/(x1-x0)*530,y=v=>175-(v-y0)/(y1-y0)*135;
  let svg='<svg class="market-chart" viewBox="0 0 630 216" role="img" aria-label="확인된 가격 기록">';
  for(let i=0;i<=4;i++){const v=y0+(y1-y0)*i/4,yy=y(v);svg+='<line x1="58" x2="588" y1="'+yy+'" y2="'+yy+'" stroke="#dfe8ec"/><text x="50" y="'+(yy+4)+'" text-anchor="end">'+v.toFixed(1)+'</text>';}
  for(const s of series){for(let i=0;i<s.rows.length;i++){const r=s.rows[i],xx=x(annual?Date.UTC(r.year,0,1):Date.parse(r.date+'T00:00:00Z')),yy=y(r.price),prev=s.rows[i-1];if(prev&&(!annual||r.year===prev.year+1))svg+='<line x1="'+x(annual?Date.UTC(prev.year,0,1):Date.parse(prev.date+'T00:00:00Z'))+'" y1="'+y(prev.price)+'" x2="'+xx+'" y2="'+yy+'" stroke="'+s.color+'" stroke-width="2.5"/>';svg+='<circle cx="'+xx+'" cy="'+yy+'" r="4.5" fill="'+s.color+'"><title>'+escape((r.date||r.year)+' '+s.name+' '+money(r.price))+'</title></circle>';}}
  const tick=v=>new Date(v).toISOString().slice(0,annual?4:10);svg+='<text x="58" y="200">'+tick(x0)+'</text>'+(x1!==x0?'<text x="588" y="200" text-anchor="end">'+tick(x1)+'</text>':'')+'</svg>';
  return svg+'<div class="price-legend">'+series.map(s=>'<span><i style="background:'+s.color+'"></i>'+s.name+'</span>').join('')+'</div>';
 }
 function table(rows,annual=false){return '<div class="market-table-wrap"><table class="history"><thead><tr><th>'+(annual?'연도':'날짜')+'</th><th>가격</th><th>전용</th><th>'+(annual?'건수':'층')+'</th><th>출처</th></tr></thead><tbody>'+([...rows].reverse().map(r=>'<tr><td>'+escape(annual?r.year:r.date)+'</td><td>'+money(r.price)+'</td><td>'+escape(r.area==null?'추가 확인 필요':r.area+'㎡')+'</td><td>'+escape(annual?r.count??'—':r.floor||'—')+'</td><td>'+(link(r.url)?'<a target="_blank" rel="noopener noreferrer" href="'+escape(link(r.url))+'">'+escape(new URL(r.url).hostname)+'</a>':'—')+'</td></tr>').join('')||'<tr><td colspan="5">미확보</td></tr>')+'</tbody></table></div>';}
 // Existing records do not need migration or re-registration. Store an optional
 // numeric FAR at the same level as area; use the existing board/cloud storage.
 function validFar(v){return typeof v==='number'&&Number.isFinite(v)&&v>0;}
 function renderFar(a){
  const grid=byId('detailcontent')?.querySelector?.('.detailgrid');if(!grid||grid.querySelector('#hw-far-cell'))return;
  const cells=[...grid.children],areaCell=cells.find(c=>c.querySelector('small')?.textContent.trim()==='전용면적');if(!areaCell)return;
  // The existing detail card has four cells. Lay out three cells in its first
  // row and preserve the two equal-width transaction cells in the second row.
  if(cells.length===4&&cells.indexOf(areaCell)===1){grid.style.gridTemplateColumns='repeat(6,minmax(0,1fr))';grid.style.columnGap='10px';cells.forEach((c,i)=>{c.style.gridColumn=i<2?'span 2':'span 3';c.style.minWidth='0';});}
  const cell=document.createElement('div');cell.id='hw-far-cell';cell.style.gridColumn=cells.length===4&&cells.indexOf(areaCell)===1?'span 2':'';cell.style.minWidth='0';
  cell.innerHTML='<small>용적률</small><span id="hw-far-value"></span> <button type="button" id="hw-far-edit" style="font-size:11px;padding:2px 5px;white-space:nowrap;line-height:1.3;vertical-align:middle" aria-label="용적률 수정">수정</button><div id="hw-far-source" style="font-size:11px;overflow-wrap:anywhere;margin-top:4px"></div>';
  areaCell.after(cell);
  function paint(record){
   cell.querySelector('#hw-far-value').textContent=validFar(record.far)?record.far.toLocaleString('ko-KR',{maximumFractionDigits:6})+'%':'미확인';
   const host=cell.querySelector('#hw-far-source');host.textContent='';const source=validFar(record.far)?link(record.farUrl):'';
   if(source){const anchor=document.createElement('a');anchor.href=source;anchor.target='_blank';anchor.rel='noopener noreferrer';anchor.textContent='출처';host.append(anchor);}
   else if(validFar(record.far))host.textContent='출처 추가 확인 필요';
  }
  paint(a);
  cell.querySelector('#hw-far-edit').onclick=()=>{
   try{
    if(byId('add')?.disabled)throw Error('동기화 중입니다. 완료 후 다시 시도하세요.');
    const data=app.getData(),record=data.find(x=>x.id===a.id);if(!record)throw Error('아파트를 찾을 수 없어요.');
    const answer=window.prompt('실제 단지 용적률(%)을 입력하세요. 빈칸으로 저장하면 미확인으로 변경됩니다.',validFar(record.far)?String(record.far):'');if(answer===null)return;
    const raw=answer.trim(),m=raw.match(/^(\d[\d,]*(?:\.\d+)?)\s*%?$/),next=raw&&m?Number(m[1].replace(/,/g,'')):null;
    if(raw&&!validFar(next))throw Error('용적률은 0보다 큰 숫자로 입력해 주세요.');
    if(next===record.far||(!validFar(record.far)&&next===null))return;
    record.far=next;record.farUrl='';app.replaceData(data);window.homeCloud?.changed?.();paint(record);app.notify('용적률을 저장했어요');
   }catch(e){app.notify(e.message);}
  };
 }
 const oldRender=window.renderMarketHistory;
 window.renderMarketHistory=function(a){
  renderFar(a);
  const root=byId('market-history');if(!root)return;
  const m=a.pasteMarket;if(!m){oldRender?.(a);}else{
   const n=m.naverAsks||[],k=m.kbAsks||[],t=m.trades||[],y=m.annual||[];
   const extra=(m.partial||[]).map(r=>'<li>'+escape(r.key||'참고 자료')+' — '+escape(r.raw||'')+'<br><small>'+escape((r.issues||[]).join(' · '))+'</small></li>').join('');
   const reports=(m.reports||[]).map((r,i)=>'<details><summary>조사 원문 '+(i+1)+' · '+escape(r.importedAt)+'</summary><div style="white-space:pre-wrap;overflow-wrap:anywhere">'+escape(r.text)+'</div></details>').join('');
   // Keep the original historical display for seed records and add the imported data underneath.
   if(a.marketHistory||window.PRICE_HISTORY?.[a.id])oldRender?.(a);else root.innerHTML='';
   root.insertAdjacentHTML('beforeend','<h3>최저 매매 호가 · KB 기록</h3>'+chart([{name:'최저 매매 호가',color:'#d27b2b',rows:n},{name:'KB 매물평균가',color:'#8052b3',rows:k}])+'<p class="meta">마지막 확보 가격 기준 · 현재 매물 유효 여부는 출처에서 확인하세요. 개별 호가와 평균가는 별도 지표입니다.</p><h3>최저 매매 호가</h3>'+table(n)+'<h3>KB 매물평균가</h3>'+table(k)+'<h3>최근 10개년 연평균 실거래가</h3>'+chart([{name:'연평균 실거래',color:'#2b806b',rows:y}],true)+table(y,true)+'<h3>개별 실거래 내역</h3>'+table(t)+(extra?'<details open><summary>추가 확인이 필요한 자료 ('+(m.partial||[]).length+'건) · 원값 보존</summary><ul style="overflow-wrap:anywhere">'+extra+'</ul></details>':'')+(m.researchNote?'<p class="meta">조사 참고: '+escape(m.researchNote)+'</p>':'')+reports);
  }
  // The existing renderer also runs in a minimal DOM during CI tests.
  if(typeof document.createElement!=='function'||typeof root.append!=='function'||typeof dialog.querySelector!=='function')return;
  const update=document.createElement('button');update.type='button';update.textContent='GPT 조사 결과 갱신';update.style.marginTop='12px';update.onclick=()=>{if(byId('editmemo')?.value!==(a.memo||'')){app.notify('검토 메모를 먼저 저장한 뒤 갱신해 주세요.');return;}byId('detail').close();byId('manualcandidate').value=a.name;purpose.value=a.purpose||'';input.value='';memo.value='';refresh();open();};root.append(update);
  const manualPrice=document.createElement('button');manualPrice.type='button';manualPrice.textContent='호가 직접 입력';manualPrice.style.margin='12px 0 0 8px';manualPrice.onclick=()=>{try{
   if(byId('add')?.disabled)throw Error('동기화 중입니다.');const v=window.prompt('직접 확인한 개별 매매 호가 (억원)',a.displayRecord?.price??'');if(v===null||!v.trim())return;const price=Number(v);if(!positive(price))throw Error('올바른 가격을 입력하세요.');
   const date=window.prompt('실제 확인 날짜 (YYYY-MM-DD)',todayISO());if(date===null)return;if(!dateOK(date))throw Error('확인 날짜를 확인하세요.');const rawUrl=window.prompt('출처 URL (모르면 빈칸)','');if(rawUrl===null)return;const url=link(rawUrl);if(rawUrl&&!url)throw Error('올바른 URL을 입력하세요.');
   const data=app.getData(),r=data.find(x=>x.id===a.id);if(!r)throw Error('등록 정보를 찾지 못했어요.');const rec={date,price,area:r.area,url,label:'최저 매매 호가 · 직접 입력',floor:'',building:'',description:'사용자가 확인한 개별 매매 호가'};const h={date,price,source:rec.label,url};r.history.push(h);r.pasteMarket??={};(r.pasteMarket.naverAsks??=[]).push(rec);r.pasteMarket.naverAsks.sort((a,b)=>a.date.localeCompare(b.date));const old=r.displayRecord||r.history.slice(0,-1).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);if(!old||date>=old.date){r.displayRecord=h;r.kind=rec.label;r.url=url;delete r.listing;}r.memo=byId('editmemo')?.value??r.memo;app.replaceData(data);window.homeCloud?.changed?.();byId('detail').close();findCard(r.id)?.click();app.notify('호가를 저장했어요.');
  }catch(e){app.notify(e.message);}};root.append(manualPrice);
 };
 function open(){byId('manualprompt').value=buildPrompt();byId('manualcopystatus').textContent='';dialog.showModal();}
 byId('additionguide').onclick=open;
 byId('closemanual').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 byId('buildmanualprompt').onclick=()=>{byId('manualprompt').value=buildPrompt();byId('manualcopystatus').textContent='입력한 정보를 반영했어요.'};
 for(const id of ['manualrepo','manualcandidate'])byId(id).addEventListener('input',()=>{byId('manualprompt').value=buildPrompt();byId('manualcopystatus').textContent=''});
 byId('copymanualprompt').onclick=async()=>{try{await navigator.clipboard.writeText(byId('manualprompt').value);byId('manualcopystatus').textContent='복사했어요.'}catch{byId('manualprompt').hidden=false;byId('manualprompt').focus();byId('manualprompt').select();byId('manualcopystatus').textContent='자동 복사가 차단됐어요. 요청 문구를 직접 복사해 주세요.'}};
 window.homeWatchPaste={parse:parseText,buildPrompt};
 if(typeof dialog.querySelector!=='function')return;
 byId('manualtitle').textContent='아파트 추가';
 const versionNote=document.createElement?.('small');if(versionNote){versionNote.textContent='자료 보존 R5.1';versionNote.style.cssText='color:#738492;font-size:11px;margin-left:8px';byId('manualtitle').append(versionNote);}
 const manualAdd=byId('add').onclick;
 byId('additionguide').hidden=true;
 byId('add').onclick=open;
 byId('manualcandidate').placeholder='아파트 이름 또는 네이버 부동산 링크';
 byId('manualcandidate').rows=2;
 byId('manualrepo').hidden=true;
 for(const id of ['manualrepo','manualprompt']){const label=dialog.querySelector('label[for="'+id+'"]');if(label)label.hidden=true;}
 byId('manualprompt').hidden=true;
 byId('buildmanualprompt').hidden=true;
 const steps=dialog.querySelector('.manualsteps');if(steps)steps.hidden=true;
 const info=dialog.querySelector('p.meta');if(info)info.textContent='아파트 한 곳을 GPT로 조사하고 답변을 붙여 넣으세요. GPT 검토 의견은 검토 메모에 자동 저장됩니다. 투자 목적은 직접 작성합니다.';
 const candidateLabel=dialog.querySelector('label[for="manualcandidate"]');if(candidateLabel)candidateLabel.textContent='아파트 이름 / 링크';
 byId('copymanualprompt').textContent='GPT 조사 요청 복사';
 byId('copymanualprompt').onclick=async()=>{if(!byId('manualcandidate').value.trim()){byId('manualcopystatus').textContent='아파트 이름을 먼저 입력하세요.';return;}const p=buildPrompt();byId('manualprompt').value=p;try{await navigator.clipboard.writeText(p);byId('manualcopystatus').textContent='복사했어요. GPT에 붙여 넣으세요.';}catch{byId('manualprompt').hidden=false;byId('manualprompt').focus();byId('manualprompt').select();byId('manualcopystatus').textContent='자동 복사가 차단됐어요. 선택한 요청 문구를 복사해 주세요.';}};
 const panel=dialog.querySelector('.panel');if(!panel)return;
 panel.insertAdjacentHTML('beforeend','<section style="border-top:1px solid #e0e8ee;margin-top:20px;padding-top:16px"><label for="hw-answer">GPT 조사 답변</label><textarea id="hw-answer" rows="5" placeholder="GPT가 조사한 일반 텍스트 답변 전체를 붙여 넣으세요." style="width:100%;font-size:14px"></textarea><label for="hw-purpose" style="margin-top:14px">투자 목적 · 직접 입력</label><input id="hw-purpose" maxlength="100" placeholder="예: 실거주, 재건축 기대, 직주근접" style="width:100%"><label for="hw-memo" style="margin-top:14px">내 추가 검토 메모 (선택)</label><textarea id="hw-memo" rows="2" maxlength="2000" placeholder="GPT 검토 의견 뒤에 덧붙일 내 생각" style="width:100%"></textarea><div id="hw-preview-result" role="status" style="white-space:pre-wrap;margin-top:12px;line-height:1.65;font-size:14px"></div><button type="button" class="primary" id="hw-import" disabled style="width:100%;margin-top:14px">목록에 추가</button><button type="button" id="hw-direct" style="margin-top:12px;width:100%">직접 입력하기</button></section>');
 const input=byId('hw-answer'),purpose=byId('hw-purpose'),memo=byId('hw-memo'),preview=byId('hw-preview-result'),commit=byId('hw-import');
 function current(){return parseText(input.value,purpose.value,memo.value);}
 function refresh(){commit.disabled=true;preview.textContent='';if(!input.value.trim())return;try{const r=current(),a=r.added[0];if(!a){preview.textContent=[...r.skipped,...r.warnings].join(' · ');return;}const m=a.pasteMarket,show=rows=>rows.length?money(rows.at(-1).price):'추가 확인 필요',p=a.displayRecord?.price;preview.textContent=[a.name+' · 전용 '+(a.area??'확인 중')+'㎡ / 용적률 '+(validFar(a.far)?a.far+'%':'추가 확인 필요'),'최저 매매 호가 '+show(m.naverAsks)+' / KB '+show(m.kbAsks)+' / 실거래 '+show(m.trades),'등록 위치: '+a.region+' / '+(positive(p)?(p<4?'4억원 미만':(Math.floor(p/2)*2)+'~'+(Math.floor(p/2)*2+2)+'억원'):'가격 확인 중'),'연평균 자료 '+m.annual.length+'개년 · 참고 자료 '+m.partial.length+'건 · 원본 답변 보존',r.updated?'기존 아파트 갱신 (기존 기록 유지)':'신규 등록',a.memo?'검토 메모 저장 예정':'검토 메모 추가 확인 필요',...r.warnings].join('\n');commit.textContent=r.updated?'기존 아파트 갱신':'목록에 추가';commit.disabled=false;}catch(e){preview.textContent=e.message;}}
 for(const el of [input,purpose,memo])el.addEventListener('input',refresh);
 byId('hw-direct').onclick=()=>{dialog.close();manualAdd?.();};
 function findCard(id){return [...(byId('board')?.querySelectorAll('[data-id]')||[])].find(el=>el.dataset.id===id);}
 function reveal(card){card.scrollIntoView?.({block:'center',inline:'center'});card.focus?.({preventScroll:true});card.animate?.([{outline:'3px solid #27836c'},{outline:'3px solid transparent'}],{duration:2400});}
 commit.onclick=()=>{
  try{
   if(byId('add').disabled)throw Error('동기화 중입니다. 완료 후 다시 시도하세요.');
   const r=current();if(!r.added.length)throw Error(r.skipped.join(' · ')||'새로 추가할 단지가 없어요.');
   const a=r.added[0],before=app.getData(),search=byId('search');
   if(search)search.value='';
   app.replaceData(r.updated?before.map(x=>x.id===a.id?a:x):[...before,a]);
   if(!app.getData().some(x=>x.id===a.id))throw Error('등록 후 데이터 확인에 실패했습니다. 답변은 남겨 두었습니다.');
   window.homeCloud?.changed?.();
   const card=findCard(a.id);
   if(!card){preview.textContent='저장은 완료됐지만 목록에서 카드가 확인되지 않습니다. 중복 등록하지 마세요. 백업 후 목록 표시 문제를 확인하세요. ('+a.name+' / '+a.region+')';commit.disabled=true;return;}
   input.value='';purpose.value='';memo.value='';byId('manualcandidate').value='';refresh();dialog.close();reveal(card);app.notify(a.name+(r.updated?' — 기록을 갱신했어요':' — 목록에 추가했어요'));
  }catch(e){preview.textContent=e.message;}
 };
})();
