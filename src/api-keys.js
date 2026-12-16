// Original API key system - keys generated server-side, never commit real keys
export function makeKey(){return "palm_"+crypto.randomUUID().replaceAll("-","")}
export function checkKey(k){return typeof k==="string" && k.startsWith("palm_") && k.length>20}
