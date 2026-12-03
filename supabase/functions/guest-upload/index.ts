Deno.serve(request => new Response(request.method === 'OPTIONS' ? null : JSON.stringify({error:'Bitte melde dich auf midavate.com an, um eine Klausur hochzuladen.'}), {
 status: request.method === 'OPTIONS' ? 204 : 410,
 headers: {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': 'https://midavate.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
 }
}));
