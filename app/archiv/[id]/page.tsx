import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import Archive from '../archive';
// @ts-ignore shared pure module
import {archiveDocumentPath} from '../../../lib/auth-path.mjs';

export const metadata:Metadata={title:'Klausur ansehen | Altklausuro',robots:{index:false,follow:true}};

export default async function DocumentPage({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  if(!archiveDocumentPath('/archiv/'+id))notFound();
  return <Archive documentId={id}/>;
}
