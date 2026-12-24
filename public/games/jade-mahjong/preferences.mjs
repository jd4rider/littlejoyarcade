export const SETTINGS_KEY='lja:jade-mahjong:settings:v1'
export function readPreferences(storage){
 let saved=null
 try{saved=JSON.parse(storage.getItem(SETTINGS_KEY))}catch{}
 return {particles:typeof saved?.particles==='boolean'?saved.particles:true,sound:typeof saved?.sound==='boolean'?saved.sound:true}
}
export function storePreferences(storage,prefs){
 try{storage.setItem(SETTINGS_KEY,JSON.stringify({particles:prefs.particles===true,sound:prefs.sound===true}))}catch{}
}
export function particlesAllowed(prefs,reduced){return prefs.particles===true&&!reduced}
