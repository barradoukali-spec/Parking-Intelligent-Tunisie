const CAPACITY = 50;
const storageKey = 'smartparking-demo-records';
let records = JSON.parse(localStorage.getItem(storageKey) || '[]');
const $ = id => document.getElementById(id);
function nowISO(){return new Date().toISOString();}
function fmt(date){if(!date)return '—';return new Date(date).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'});}
function duration(start,end){if(!start||!end)return '—';let mins=Math.max(0,Math.floor((new Date(end)-new Date(start))/60000));let h=Math.floor(mins/60),m=mins%60;return h?`${h} h ${m} min`:`${m} min`;}
function save(){localStorage.setItem(storageKey,JSON.stringify(records));render();}
function render(){
 const active=records.filter(r=>!r.exit);
 const today=new Date().toDateString();
 const todayEntries=records.filter(r=>new Date(r.entry).toDateString()===today).length;
 $('inside').textContent=active.length;$('available').textContent=Math.max(0,CAPACITY-active.length);
 $('entriesToday').textContent=todayEntries;$('occupiedLabel').textContent=active.length;$('freeLabel').textContent=Math.max(0,CAPACITY-active.length);
 const p=Math.min(100,Math.round(active.length/CAPACITY*100));$('percent').textContent=p+'%';
 $('ring').style.background=`conic-gradient(#3778f6 ${p}%, #e8eef7 ${p}% 100%)`;
 $('rows').innerHTML=records.slice().reverse().map(r=>`<tr><td class="plate-cell">${escapeHTML(r.plate)}</td><td>${fmt(r.entry)}</td><td>${fmt(r.exit)}</td><td>${duration(r.entry,r.exit)}</td><td><span class="badge ${r.exit?'out':'inside'}">${r.exit?'Sorti':'À l’intérieur'}</span></td></tr>`).join('');
 $('empty').style.display=records.length?'none':'block';
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('submitBtn').addEventListener('click',()=>{
 const plate=$('plate').value.trim().toUpperCase(),action=$('action').value;
 if(!plate){$('feedback').textContent='Veuillez saisir une plaque d’immatriculation.';return;}
 if(action==='entry'){
   if(records.some(r=>r.plate===plate&&!r.exit)){$('feedback').textContent='Ce véhicule est déjà enregistré dans le parking.';return;}
   if(records.filter(r=>!r.exit).length>=CAPACITY){$('feedback').textContent='Parking complet !';return;}
   records.push({plate,entry:nowISO(),exit:null});$('feedback').textContent='Entrée enregistrée avec succès.';
 }else{
   const active=records.find(r=>r.plate===plate&&!r.exit);
   if(!active){$('feedback').textContent='Aucune entrée active trouvée pour cette plaque.';return;}
   active.exit=nowISO();$('feedback').textContent='Sortie enregistrée. Durée : '+duration(active.entry,active.exit);
 }
 $('plate').value='';save();
});
$('cameraBtn').addEventListener('click',()=>{$('feedback').textContent='Prototype Web : branchement caméra/OCR à effectuer via le module Python.';});
$('clearBtn').addEventListener('click',()=>{if(confirm('Supprimer tout l’historique de démonstration ?')){records=[];save();$('feedback').textContent='Historique effacé.';}});
$('today').textContent=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
render();
