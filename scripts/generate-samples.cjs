const fs=require('fs');
const path=require('path');
const samples=require('./sample-data.json');
const root=path.resolve(__dirname,'..');
fs.mkdirSync(path.join(root,'public','muster'),{recursive:true});
function literal(s){return '('+Array.from(s).map(c=>{const n=c.charCodeAt(0);if(n>255)throw Error('Unsupported PDF character: '+c);return n<32||n>126?'\\'+n.toString(8).padStart(3,'0'):/[()\\]/.test(c)?'\\'+c:c}).join('')+')'}
function makePdf(d){
 const pages=[];let cmds=[],y=780;
 const text=(s,x,y,size=11,bold=false)=>cmds.push(`BT /${bold?'F2':'F1'} ${size} Tf 1 0 0 1 ${x} ${y} Tm ${literal(s)} Tj ET`);
 const wrap=(s,size=11)=>{let lines=[],line='';const max=Math.floor(490/(size*.54));for(const word of s.split(/\s+/)){if(line&&line.length+word.length+1>max){lines.push(line);line=''}line+=(line?' ':'')+word}if(line)lines.push(line);return lines};
 const para=(s,size=11,bold=false)=>{for(const line of wrap(s,size)){if(y<95)throw Error('Page overflow: '+d.subject);text(line,52,y,size,bold);y-=size+5}y-=8};
 const start=(label)=>{cmds=['0.08 0.19 0.15 rg'];y=780; text('Altklausuro',52,y,16,true);text(label,385,y,10);y-=43;para(d.subject+' | '+(d.grade>=12?'Q'+d.grade:d.grade+'. Klasse')+' | 1. Halbjahr',11,true);para(d.topic,20,true);};
 const finish=(n)=>{cmds.push('0.45 0.48 0.46 rg');text('Selbst erstelltes Muster. Keine echte Altklausur. Keine amtliche Lehrplanfreigabe.',52,53,8);text('Altklausuro | '+n,52,39,8);pages.push(cmds.join('\n'));};
 start('MUSTER / AUFGABEN');para('Arbeitszeit: 45 Minuten | 30 Punkte | drei Aufgaben zu je 10 Punkten',10);para(d.source);
 if(d.subject==='Kunst'){cmds.push('0.12 0.42 0.31 rg 65 430 170 105 re f','0.86 0.39 0.14 rg','320 508 m 320 528 336 544 356 544 c 376 544 392 528 392 508 c 392 488 376 472 356 472 c 336 472 320 488 320 508 c f','0.12 0.17 0.15 rg 340 412 32 44 re f','0.08 0.19 0.15 rg');y=385;}
 d.tasks.forEach((s,i)=>{para('Aufgabe '+(i+1)+' / 10 Punkte',11,true);para(s)});finish(1);
 start('MUSTER / LÖSUNGSHINWEISE');para('Die Hinweise dienen zur Selbstkontrolle. Andere fachlich richtige Lösungen sind möglich.',10);d.solutions.forEach((s,i)=>{para('Aufgabe '+(i+1),12,true);para(s)});para('Bewertung: je Aufgabe bis zu 10 Punkte. Inhalt und nachvollziehbare Begründung zählen. Bei offenen Schreib- und Gestaltungsaufgaben auch Aufbau und sprachliche bzw. gestalterische Ausführung berücksichtigen.',10);finish(2);
 const objects=[null,'<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [5 0 R 7 0 R] /Count 2 >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
 pages.forEach((s,i)=>{objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(6+i*2)+' 0 R >>');objects.push('<< /Length '+Buffer.byteLength(s,'ascii')+' >>\nstream\n'+s+'\nendstream')});
 let pdf='%PDF-1.4\n',offsets=[0];for(let i=1;i<objects.length;i++){offsets.push(Buffer.byteLength(pdf,'ascii'));pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n'}const xref=Buffer.byteLength(pdf,'ascii');pdf+='xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return pdf;
}
const records=samples.map((d,i)=>{const slug=String(i+1).padStart(2,'0');fs.writeFileSync(path.join(root,'public','muster',slug+'.pdf'),makePdf(d),'ascii');return {id:'f0a12026-0000-4000-8000-'+String(i+1).padStart(12,'0'),title:'Musterklausur: '+d.topic,subject:d.subject,grade:d.grade,semester:1,topic:d.topic,has_solution:true,format:'PDF',material_type:'Schulaufgabe',owner_id:null,status:'approved',is_sample:true,sample_url:'https://midavate.com/muster/'+slug+'.pdf',rights_note:'Eigenständig für Altklausuro erstelltes Übungsmuster mit Lösungshinweisen. Keine echte Schulaufgabe; keine fremden Aufgaben oder Quellen übernommen.',content:JSON.stringify(d.tasks),file_path:null}});
fs.writeFileSync(path.join(root,'scripts','sample-records.json'),JSON.stringify(records,null,2));
console.log(JSON.stringify({pdfs:records.length,pages:records.length*2}));
