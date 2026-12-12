export async function uploadProblem(exam,proof){
 const read=async f=>new Uint8Array(await f.slice(0,12).arrayBuffer());
 const [a,b]=await Promise.all([read(exam),read(proof)]);
 const matches=(bytes,...magic)=>magic.every((n,i)=>n===bytes[i]);
 if(!matches(a,37,80,68,70,45))return 'Das Aufgabenblatt muss eine PDF sein.';
 const ok={
 'application/pdf':matches(b,37,80,68,70,45),
 'image/png':matches(b,137,80,78,71,13,10,26,10),
 'image/jpeg':matches(b,255,216,255),
 'image/webp':matches(b,82,73,70,70)&&matches(b.slice(8),87,69,66,80)
 };
 if(!ok[proof.type])return 'Bitte prüfe das Format der Freigabe. Erlaubt sind PDF, JPG, PNG und WebP.';
 if(proof.type==='application/pdf'&&exam.size===proof.size){
  const [x,y]=await Promise.all([exam.arrayBuffer(),proof.arrayBuffer()]);
  const bytes=new Uint8Array(y);
  if(new Uint8Array(x).every((v,i)=>v===bytes[i]))return 'Du hast zweimal dieselbe Datei gewählt. Das Blatt gehört ins erste Feld, die unterschriebene Freigabe ins zweite.';
 }
 return '';
}
