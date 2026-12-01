export function safeAuthPath(value){return ['/konto','/gespeichert','/archiv','/archiv?upload=1'].includes(value)?value:'/konto';}
