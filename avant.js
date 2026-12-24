// Remplace ce que claude.ai fournissait : ici, le PDF s'enregistre directement depuis le navigateur
{const save=async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(data);a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
self.claude={use:async n=>n==='downloads'?{save}:null}}
