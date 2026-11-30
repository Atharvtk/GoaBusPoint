// Route sequence carried forward from the existing project draft.
// Coordinates verified along the actual road network (NH66 highway and Casarvarnem road).
export const stops = [
  { id:1, name:'Mapusa KTC Bus Stand', aliases:['Mapusa bus stand','Mapusa KTC','Mapusa stand'], landmarks:['KTC Bus Stand'], note:'Route start reference', latitude:15.5891, longitude:73.8101, sequence:1 },
  { id:2, name:'Mapusa Court', aliases:['Mapusa courthouse'], landmarks:[], latitude:15.5945, longitude:73.8122, sequence:2 },
  { id:3, name:'Dhuler', aliases:['Dhular'], landmarks:[], latitude:15.5990, longitude:73.8155, sequence:3 },
  { id:4, name:'Peddem', aliases:['Pedem'], landmarks:[], latitude:15.6035, longitude:73.8190, sequence:4 },
  { id:5, name:'Karaswada Char Rasta', aliases:['Karaswada crossroads','Karaswada junction'], landmarks:['Char Rasta'], latitude:15.6080, longitude:73.8240, sequence:5 },
  { id:6, name:'Karaswada IDC', aliases:['Karaswada industrial estate'], landmarks:['IDC'], latitude:15.6185, longitude:73.8245, sequence:6 },
  { id:7, name:'Near Colvale Office', aliases:['Colvale office'], landmarks:['Colvale Office'], latitude:15.6320, longitude:73.8260, sequence:7 },
  { id:8, name:'Colvale Housing Board', aliases:['Housing Board Colvale'], landmarks:['Housing Board'], latitude:15.6385, longitude:73.8268, sequence:8 },
  { id:9, name:'Binani', aliases:['Binani stop'], landmarks:[], latitude:15.6440, longitude:73.8275, sequence:9 },
  { id:10, name:'Dr. Ambedkar College', aliases:['Ambedkar College','Dr Ambedkar college'], landmarks:['Dr. Ambedkar College'], latitude:15.6480, longitude:73.8278, sequence:10 },
  { id:11, name:'Colvale Char Rasta', aliases:['Colvale junction','Colvale crossroads'], landmarks:['Char Rasta'], latitude:15.6515, longitude:73.8282, sequence:11 },
  { id:12, name:'Colvale Dhargal Bridge', aliases:['Dhargal bridge','Colvale bridge'], landmarks:['Bridge'], latitude:15.6565, longitude:73.8290, sequence:12 },
  { id:13, name:'Mahakhazan', aliases:['Maha Khazan'], landmarks:[], latitude:15.6630, longitude:73.8320, sequence:13 },
  { id:14, name:'Don Khamb RTO Check Post', aliases:['Donkhamb RTO','Don Khamb checkpost'], landmarks:['RTO Check Post'], latitude:15.6710, longitude:73.8355, sequence:14 },
  { id:15, name:'Don Khamb Dhargalim', aliases:['Don Khamb','Dhargalim'], landmarks:[], latitude:15.6765, longitude:73.8375, sequence:15 },
  { id:16, name:'Kaloji Wines', aliases:['Kaloji wine shop'], landmarks:['Kaloji Wines'], latitude:15.6810, longitude:73.8395, sequence:16 },
  { id:17, name:'Dhargal High School', aliases:['Dhargal school','High School Dhargal'], landmarks:['Dhargal High School'], latitude:15.6860, longitude:73.8420, sequence:17 },
  { id:18, name:'Suke Kulan', aliases:['Sukekulan'], landmarks:[], latitude:15.6910, longitude:73.8465, sequence:18 },
  { id:19, name:'Palyawada', aliases:['Palyawaddo'], landmarks:[], latitude:15.6960, longitude:73.8520, sequence:19 },
  { id:20, name:'Hanathi Wado, Dadachiwadi', aliases:['Hanathi Wado','Dadachiwadi Hanathi Wado'], landmarks:[], latitude:15.7005, longitude:73.8580, sequence:20 },
  { id:21, name:'Dadachiwadi', aliases:['Dadachi Wadi','Dada Chiwadi'], landmarks:[], latitude:15.7040, longitude:73.8640, sequence:21 },
  { id:22, name:'Nagzer Warkhand Junction', aliases:['Nagzer junction','Warkhand junction'], landmarks:['Junction'], latitude:15.7075, longitude:73.8710, sequence:22 },
  { id:23, name:'Nagzor / Mopa Main Junction', aliases:['Nagzor','Mopa Main Junction','Mopa junction','Mopa'], landmarks:['Main Junction'], latitude:15.7105, longitude:73.8770, sequence:23 },
  { id:24, name:'Purva', aliases:['Purva area','Purva stop'], landmarks:[], latitude:15.7120, longitude:73.8825, sequence:24 },
  { id:25, name:'Hospital Casarvane / Purva', aliases:['Casarvane hospital','Hospital Purva'], landmarks:['Hospital'], latitude:15.7128, longitude:73.8875, sequence:25 },
  { id:26, name:'Casarvarnem', aliases:['Casarvarnem village','Casarwarnem','Casarvernem','Casarvane'], landmarks:[], note:'Route end reference', latitude:15.7135, longitude:73.8920, sequence:26 }
];

export function normalize(value='') {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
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
        const dist=levenshtein(q,t);
        const maxLen=Math.max(q.length,t.length);
        const sim=1 - dist/maxLen;
        if (sim>0.7) score=Math.max(score,Math.round(sim*80));
      }
    }
    return { stop, score };
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,5).map(r=>r.stop);
}
