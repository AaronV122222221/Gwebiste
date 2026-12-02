export const subjects=['Mathematik','Deutsch','Englisch','Biologie','Geographie','Geschichte','Physik','Chemie','Informatik','Ethik','Politik und Gesellschaft','Wirtschaft und Recht','Französisch','Latein','Spanisch','Religion','Kunst','Musik'];

export function filterDocuments(docs,{query='',grade='',semester='',subject='',materialType='',solutions=false}) {
 const q=query.trim().toLocaleLowerCase('de');
 const year = q.match(/^(?:klasse\s+|jahrgang(?:sstufe)?\s+|q\s*)?(1[0-3]|[5-9])(?:\.?\s+(?:klasse|jahrgang(?:sstufe)?))?$/);
 return docs.filter(d=>(!q||(year ? d.grade===Number(year[1]) : `${d.title} ${d.topic} ${d.subject}`.toLocaleLowerCase('de').includes(q)))
   &&(!grade||d.grade===Number(grade))
   &&(!semester||d.semester===Number(semester))
   &&(!subject||d.subject===subject)
   &&(!materialType||(d.material_type||'Schulaufgabe')===materialType)
   &&(!solutions||d.has_solution));
}

export function sortDocuments(docs,sort='newest') {
 const newest=(a,b)=>new Date(b.created_at||0).getTime()-new Date(a.created_at||0).getTime()||String(a.id).localeCompare(String(b.id));
 return [...docs].sort((a,b)=>sort==='likes'?(Number(b.like_count)||0)-(Number(a.like_count)||0)||newest(a,b):newest(a,b));
}
