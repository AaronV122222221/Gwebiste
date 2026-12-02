export function archiveDocumentPath(value) {
 return typeof value==='string' && /^\/archiv\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
}

export function safeAuthPath(value) {
 return ['/konto','/gespeichert','/archiv','/archiv?upload=1'].includes(value)||archiveDocumentPath(value)?value:'/konto';
}
