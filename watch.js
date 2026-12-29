(() => {
  "use strict";
  const canvas=document.getElementById("unity-canvas");
  const cover=document.getElementById("cover"), bar=document.getElementById("bar"), label=document.getElementById("status");
  let game, blurred=false, sent=false, rendered=false, ready=false;
  function sync(){
    const paused=document.hidden || blurred;
    if(!game || !rendered || paused===sent) return;
    game.SendMessage("WatchPlatform","PlatformPause",paused?"1":"0");
    sent=paused;
    canvas.style.pointerEvents=paused?"none":"";
  }
  function finish(){
    if(!game || !rendered || ready)return;
    ready=true;
    sync();
    requestAnimationFrame(()=>{
      cover.hidden=true;
    });
  }
  window.watchHost={
    rendered(){rendered=true;finish()},
    touch(){return matchMedia("(pointer:coarse)").matches ? 1 : 0}
  };
  window.addEventListener("blur",()=>{blurred=true;sync()});
  window.addEventListener("focus",()=>{blurred=false;sync()});
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("pagehide",()=>{blurred=true;sync()});
  window.addEventListener("pageshow",()=>{blurred=false;sync()});
  for(const name of ["contextmenu","selectstart","dragstart","touchmove","wheel"])
    document.addEventListener(name,e=>e.preventDefault(),{passive:false});
  window.addEventListener("keydown",e=>{
    if(["Tab","Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.code))e.preventDefault();
  });
  async function boot(){
    game=await createUnityInstance(canvas,{
      dataUrl:"Build/WebOutpost.data.unityweb",
      frameworkUrl:"Build/WebOutpost.framework.js.unityweb",
      codeUrl:"Build/WebOutpost.wasm.unityweb",
      streamingAssetsUrl:"StreamingAssets",companyName:"DefaultCompany",
      productName:"Рубеж дозора",productVersion:"0.1.0",autoSyncPersistentDataPath:true,
      devicePixelRatio:Math.min(1.5, Math.max(window.watchHost.touch() ? 0.75 : 1, window.devicePixelRatio || 1))
    },n=>{bar.style.transform="scaleX("+n+")";label.textContent=n>=1?"Подготовка дозора…":"Загрузка "+Math.floor(n*100)+"%"});
    finish();
  }
  boot().catch(err=>{
    console.error(err);
    label.textContent="Не удалось загрузить игру. Проверьте соединение.";
    const retry=document.getElementById("retry");retry.hidden=false;retry.onclick=()=>location.reload();
  });
})();
