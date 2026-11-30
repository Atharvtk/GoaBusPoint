// Route sequence carried forward from the existing project draft.
// Aliases are SEARCH CANDIDATES only. Confirm with passengers/field visits before calling them verified.
export const stops = [
  { id:1, name:'Mapusa KTC Bus Stand', aliases:['Mapusa bus stand','Mapusa KTC','Mapusa stand'], landmarks:['KTC Bus Stand'], note:'Route start reference' },
  { id:2, name:'Mapusa Court', aliases:['Mapusa courthouse'], landmarks:[] },
  { id:3, name:'Dhuler', aliases:['Dhular'], landmarks:[] },
  { id:4, name:'Peddem', aliases:['Pedem'], landmarks:[] },
  { id:5, name:'Karaswada Char Rasta', aliases:['Karaswada crossroads','Karaswada junction'], landmarks:['Char Rasta'], },
  { id:6, name:'Karaswada IDC', aliases:['Karaswada industrial estate'], landmarks:['IDC'] },
  { id:7, name:'Near Colvale Office', aliases:['Colvale office'], landmarks:['Colvale Office'] },
  { id:8, name:'Colvale Housing Board', aliases:['Housing Board Colvale'], landmarks:['Housing Board'] },
  { id:9, name:'Binani', aliases:['Binani stop'], landmarks:[] },
  { id:10, name:'Dr. Ambedkar College', aliases:['Ambedkar College','Dr Ambedkar college'], landmarks:['Dr. Ambedkar College'] },
  { id:11, name:'Colvale Char Rasta', aliases:['Colvale junction','Colvale crossroads'], landmarks:['Char Rasta'] },
  { id:12, name:'Colvale Dhargal Bridge', aliases:['Dhargal bridge','Colvale bridge'], landmarks:['Bridge'] },
  { id:13, name:'Mahakhazan', aliases:['Maha Khazan'], landmarks:[] },
  { id:14, name:'Don Khamb RTO Check Post', aliases:['Donkhamb RTO','Don Khamb checkpost'], landmarks:['RTO Check Post'] },
  { id:15, name:'Don Khamb Dhargalim', aliases:['Don Khamb','Dhargalim'], landmarks:[] },
  { id:16, name:'Kaloji Wines', aliases:['Kaloji wine shop'], landmarks:['Kaloji Wines'] },
  { id:17, name:'Dhargal High School', aliases:['Dhargal school','High School Dhargal'], landmarks:['Dhargal High School'] },
  { id:18, name:'Suke Kulan', aliases:['Sukekulan'], landmarks:[] },
  { id:19, name:'Palyawada', aliases:['Palyawaddo'], landmarks:[] },
  { id:20, name:'Hanathi Wado, Dadachiwadi', aliases:['Hanathi Wado','Dadachiwadi Hanathi Wado'], landmarks:[] },
  { id:21, name:'Dadachiwadi', aliases:['Dadachi Wadi','Dada Chiwadi'], landmarks:[] },
  { id:22, name:'Nagzer Warkhand Junction', aliases:['Nagzer junction','Warkhand junction'], landmarks:['Junction'] },
  { id:23, name:'Nagzor / Mopa Main Junction', aliases:['Nagzor','Mopa Main Junction','Mopa junction','Mopa'], landmarks:['Main Junction'] },
  { id:24, name:'Purva', aliases:['Purva area','Purva stop'], landmarks:[] },
  { id:25, name:'Hospital Casarvane / Purva', aliases:['Casarvane hospital','Hospital Purva'], landmarks:['Hospital'] },
  { id:26, name:'Casarvarnem', aliases:['Casarvarnem village','Casarwarnem','Casarvernem','Casarvane'], landmarks:[], note:'Route end reference' }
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
        const d=levenshtein(q,t);
        const ratio=1-d/Math.max(q.length,t.length,1);
        if (ratio>=0.62) score=Math.max(score,Math.round(ratio*78));
      }
    }
    return {...stop,score};
  }).filter(s=>s.score>=45).sort((a,b)=>b.score-a.score).slice(0,8);
}
