async function getKey(){let r=await fetch('https://palmai-api.areturns13.workers.dev/v1/keys',{method:'POST'});return r.json()}
