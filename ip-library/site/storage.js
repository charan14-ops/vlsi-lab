// Pages projects can share a browser origin. Keep production writes separate
// while preserving existing staging and offline profiles under their old keys.
export function storageKey(name,path=globalThis.location?.pathname||'/'){
 return /^\/instrument-bench(?:\/|$)/.test(path)?'production.'+name:name
}
