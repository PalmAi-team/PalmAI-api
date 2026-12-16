export function makeBot(name){return {name,api_key:"palm_"+crypto.randomUUID().replaceAll("-","")}}
