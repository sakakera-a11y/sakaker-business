/* Shared return contract for standalone Business games. */
(()=>{
'use strict';
function leave(){
 if(parent!==window){parent.postMessage({type:'sak-business-game-close'},location.origin);return;}
 location.assign(new URL('/?entertainment=1',location.origin).href);
}
window.SakBusinessGameNavigation=Object.freeze({leave});
document.addEventListener('click',e=>{
 const el=e.target.closest?.('#home,#back');if(!el)return;
 if(location.pathname==='/solitaire.html'&&el.id==='home'){e.preventDefault();e.stopImmediatePropagation();leave();}
 else if(location.pathname==='/pong.html'&&el.id==='back'){e.preventDefault();e.stopImmediatePropagation();const exit=document.getElementById('sakPongExit');if(exit)exit.click();else leave();}
},true);
})();
