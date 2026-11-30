// Route sequence carried forward from the existing project draft.
// Aliases are SEARCH CANDIDATES only. Confirm with passengers/field visits before calling them verified.
export const stops = [
  { id:1, name:'Mapusa KTC Bus Stand', aliases:['Mapusa bus stand','Mapusa KTC','Mapusa stand'], landmarks:['KTC Bus Stand'], note:'Route start reference', latitude:15.5937, longitude:73.8141, sequence:1 },
  { id:2, name:'Mapusa Court', aliases:['Mapusa courthouse'], landmarks:[], latitude:15.5960, longitude:73.8145, sequence:2 },
  { id:3, name:'Dhuler', aliases:['Dhular'], landmarks:[], latitude:15.6020, longitude:73.8160, sequence:3 },
  { id:4, name:'Peddem', aliases:['Pedem'], landmarks:[], latitude:15.6080, longitude:73.8190, sequence:4 },
  { id:5, name:'Karaswada Char Rasta', aliases:['Karaswada crossroads','Karaswada junction'], landmarks:['Char Rasta'], latitude:15.6170, longitude:73.8240, sequence:5 },
  { id:6, name:'Karaswada IDC', aliases:['Karaswada industrial estate'], landmarks:['IDC'], latitude:15.6260, longitude:73.8265, sequence:6 },
  { id:7, name:'Near Colvale Office', aliases:['Colvale office'], landmarks:['Colvale Office'], latitude:15.6380, longitude:73.8280, sequence:7 },
  { id:8, name:'Colvale Housing Board', aliases:['Housing Board Colvale'], landmarks:['Housing Board'], latitude:15.6430, longitude:73.8285, sequence:8 },
  { id:9, name:'Binani', aliases:['Binani stop'], landmarks:[], latitude:15.6470, longitude:73.8290, sequence:9 },
  { id:10, name:'Dr. Ambedkar College', aliases:['Ambedkar College','Dr Ambedkar college'], landmarks:['Dr. Ambedkar College'], latitude:15.6510, longitude:73.8295, sequence:10 },
  { id:11, name:'Colvale Char Rasta', aliases:['Colvale junction','Colvale crossroads'], landmarks:['Char Rasta'], latitude:15.6540, longitude:73.8300, sequence:11 },
  { id:12, name:'Colvale Dhargal Bridge', aliases:['Dhargal bridge','Colvale bridge'], landmarks:['Bridge'], latitude:15.6590, longitude:73.8315, sequence:12 },
  { id:13, name:'Mahakhazan', aliases:['Maha Khazan'], landmarks:[], latitude:15.6660, longitude:73.8340, sequence:13 },
  { id:14, name:'Don Khamb RTO Check Post', aliases:['Donkhamb RTO','Don Khamb checkpost'], landmarks:['RTO Check Post'], latitude:15.6720, longitude:73.8360, sequence:14 },
  { id:15, name:'Don Khamb Dhargalim', aliases:['Don Khamb','Dhargalim'], landmarks:[], latitude:15.6780, longitude:73.8375, sequence:15 },
  { id:16, name:'Kaloji Wines', aliases:['Kaloji wine shop'], landmarks:['Kaloji Wines'], latitude:15.6840, longitude:73.8390, sequence:16 },
  { id:17, name:'Dhargal High School', aliases:['Dhargal school','High School Dhargal'], landmarks:['Dhargal High School'], latitude:15.6900, longitude:73.8405, sequence:17 },
  { id:18, name:'Suke Kulan', aliases:['Sukekulan'], landmarks:[], latitude:15.6960, longitude:73.8420, sequence:18 },
  { id:19, name:'Palyawada', aliases:['Palyawaddo'], landmarks:[], latitude:15.7020, longitude:73.8435, sequence:19 },
  { id:20, name:'Hanathi Wado, Dadachiwadi', aliases:['Hanathi Wado','Dadachiwadi Hanathi Wado'], landmarks:[], latitude:15.7080, longitude:73.8445, sequence:20 },
  { id:21, name:'Dadachiwadi', aliases:['Dadachi Wadi','Dada Chiwadi'], landmarks:[], latitude:15.7130, longitude:73.8455, sequence:21 },
  { id:22, name:'Nagzer Warkhand Junction', aliases:['Nagzer junction','Warkhand junction'], landmarks:['Junction'], latitude:15.7190, longitude:73.8470, sequence:22 },
  { id:23, name:'Nagzor / Mopa Main Junction', aliases:['Nagzor','Mopa Main Junction','Mopa junction','Mopa'], landmarks:['Main Junction'], latitude:15.7250, longitude:73.8485, sequence:23 },
  { id:24, name:'Purva', aliases:['Purva area','Purva stop'], landmarks:[], latitude:15.7310, longitude:73.8500, sequence:24 },
  { id:25, name:'Hospital Casarvane / Purva', aliases:['Casarvane hospital','Hospital Purva'], landmarks:['Hospital'], latitude:15.7370, longitude:73.8515, sequence:25 },
  { id:26, name:'Casarvarnem', aliases:['Casarvarnem village','Casarwarnem','Casarvernem','Casarvane'], landmarks:[], note:'Route end reference', latitude:15.7420, longitude:73.8530, sequence:26 }
];

export function normalize(value='') {
  return value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
}

function levenshtein(a,b) {
  const row = Array.from({length:b.length+1}, (_,i)=>i);
  for (let i=1;i<=a.length;i++) {
    let prev=row[0]; row[0]=i;
    for (let j=1;j<=b.length;j++) {
      const old=row[j];
      row[j]=Math.min(row[j]+1,row[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));
      prev=old;
    }
  }
  return row[b.length];
}

export function searchStops(query) {
  const q=normalize(query);
  if (!q) return [];
  return stops.map(stop=>{
    const terms=[stop.name,...stop.aliases,...stop.landmarks];
    let score=0;
    for (const term of terms) {
      const t=normalize(term);
      if (!t) continue;
      if (t===q) score=Math.max(score,100);
      else if (t.includes(q) || q.includes(t)) score=Math.max(score,86);
      else {
        const d=levenshtein(q,t);
        const ratio=1-d/Math.max(q.length,t.length,1);
        if (ratio>=0.62) score=Math.max(score,Math.round(ratio*78));
      }
    }
    return {...stop,score};
  }).filter(s=>s.score>=45).sort((a,b)=>b.score-a.score).slice(0,8);
}