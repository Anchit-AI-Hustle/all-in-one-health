import {NextResponse} from "next/server";
import {retrieve,urgent} from "../../lib/buddhiKnowledge";
export async function POST(req:Request){
 const headers={"Cache-Control":"no-store"};
 try{
  const raw=await req.text();if(raw.length>6000)return NextResponse.json({error:"Question too long"},{status:413,headers});
  const body=JSON.parse(raw);const question=typeof body.question==="string"?body.question.trim():"";
  if(!question||question.length>1000)return NextResponse.json({error:"Enter a question of up to 1000 characters."},{status:400,headers});
  if(urgent(question))return NextResponse.json({mode:"urgent",answer:"If these symptoms are happening now or someone is in immediate danger, seek urgent medical help. In India call 112 or your local emergency number. If you may hurt yourself, contact a trusted person and seek immediate support. Do not wait for this assistant.",sources:[]},{headers});
  const hits=retrieve(question);const sources=hits.map(({id,title,url,route})=>({id,title,url,route}));
  if(!hits.length)return NextResponse.json({mode:"retrieval",answer:"I do not have enough relevant evidence to answer that. Try a question about running, yoga, meals, family care, stress or daily activity. For medical concerns, consult a qualified clinician.",sources:[]},{headers});
  // Local retrieval is always available; generation requires an explicitly configured server-side provider.
  const fallback=hits.map(h=>h.text+" ["+h.id+"]").join("\n\n");
  return NextResponse.json({mode:"retrieval",answer:fallback,sources},{headers});
 }catch{return NextResponse.json({error:"Unable to process your question."},{status:400,headers});}
}
