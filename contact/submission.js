// Submission transport only. Never opens an email app or discards a failed upload.
export async function sendInquiry(endpoint,data,fetchRequest=fetch){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),35000);
 try{
  const response=await fetchRequest(endpoint,{method:'POST',body:data,headers:{Accept:'application/json'},signal:controller.signal});
  let result;try{result=await response.json();}catch{return {ok:false,code:'INVALID_RESPONSE',message:'We could not confirm delivery. Your entries and file are still here. Please retry.'};}
  if(response.ok&&result.ok===true)return {ok:true,message:'Thank you. Your inquiry has been sent.'};
  const errors=Array.isArray(result.errors)?result.errors:[];
  const code=errors.find(error=>error.code)?.code||'SUBMISSION_REJECTED';
  if(errors.some(error=>error.code==='NO_FILE_UPLOADS'))return {ok:false,code:'NO_FILE_UPLOADS',message:'File uploads are currently unavailable for this form. Your entries and file are still here. Please try again later or include a listening link instead.'};
  const detail=errors.map(error=>error.message).filter(value=>typeof value==='string').join(' ');
  return {ok:false,code,message:(detail||'Your submission could not be accepted.')+' Your entries and file have been kept so you can correct the issue and retry.'};
 }catch(error){return {ok:false,code:error.name==='AbortError'?'TIMEOUT':'NETWORK_ERROR',message:'We could not confirm delivery. Your entries and file are still here. Check your connection and retry.'};}
 finally{clearTimeout(timeout);}
}
