const fs=require('fs');
const path=require('path');
const dir=path.resolve(__dirname,'../public/muster');
fs.mkdirSync(dir,{recursive:true});
const paragraphs=[
 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
 'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
 'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
];
const lines=['Musterklausur','Lorem ipsum','Deutsch | 10. Klasse | 1. Halbjahr','',...paragraphs.flatMap(s=>{const out=[];let line='';for(const word of s.split(' ')){if(line.length+word.length>76){out.push(line);line=''}line+=(line?' ':'')+word;}out.push(line,'');return out;})];
const escape=s=>'('+s.replace(/[()\\]/g,'\\$&')+')';
const commands=['0.1 0.16 0.13 rg'];let y=780;
lines.forEach((s,i)=>{const size=i===0?22:i===1?15:11;commands.push(`BT /F1 ${size} Tf 1 0 0 1 52 ${y} Tm ${escape(s)} Tj ET`);y-=i===0?38:i===2?36:20;});
const stream=commands.join('\n');
const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [4 0 R] /Count 1 >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents 5 0 R >>','<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream'];
let pdf='%PDF-1.4\n';const offsets=[0];objects.forEach((o,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});const xref=pdf.length;pdf+='xref\n0 6\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
fs.writeFileSync(path.join(dir,'01.pdf'),pdf,'ascii');
let sy=62;const svgText=lines.map((s,i)=>{const node=`<text x="38" y="${sy}" font-size="${i===0?20:i===1?13:10}"${i===0?' font-weight="600"':''}>${s}</text>`;sy+=i===0?34:i===2?32:19;return node}).join('');
fs.writeFileSync(path.join(dir,'01.svg'),`<svg xmlns="http://www.w3.org/2000/svg" width="595" height="842" viewBox="0 0 595 842"><rect width="595" height="842" fill="white"/><g fill="#253c30" font-family="Arial, sans-serif">${svgText}</g></svg>`);
const record={id:'f0a12026-0000-4000-8000-000000000001',title:'Musterklausur',subject:'Deutsch',grade:10,semester:1,topic:'Lorem ipsum',has_solution:false,format:'PDF',material_type:'Schulaufgabe',owner_id:null,status:'approved',is_sample:true,sample_url:'https://altklausuro.de/muster/01.pdf',rights_note:'Eigenständig erstelltes Lorem-ipsum-Dokument als einseitiges Layoutbeispiel.',content:paragraphs.join('\n\n'),file_path:null};
fs.writeFileSync(path.resolve(__dirname,'sample-records.json'),JSON.stringify([record],null,2));
fs.writeFileSync(path.resolve(__dirname,'sample-data.json'),JSON.stringify([{subject:'Deutsch',grade:10,topic:'Lorem ipsum',paragraphs}],null,2));
console.log('Created one single-page Lorem ipsum sample and matching thumbnail.');
