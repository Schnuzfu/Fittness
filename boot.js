"use strict";
(async()=>{
 const $=s=>document.querySelector(s),startup=$("#startup"),panel=startup.querySelector(".startup-panel");
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const brand='<div class="brand"><span class="brand-icon">Q<span>✦</span></span><span>quest<span class="accent">fit</span><small>DEIN FITNESS-RPG</small></span></div>';
 const root=()=>new URL("./",location.href).href;
 const config=window.QUESTFIT_CONFIG||{};
 function showError(message){startup.hidden=false;$("#app-shell").hidden=true;panel.innerHTML=brand+'<p class="warning">'+esc(message)+'</p><button class="button primary wide" id="retry">Neu laden</button>';$("#retry").addEventListener("click",()=>location.reload())}
 function showApp(){startup.hidden=true;$("#app-shell").hidden=false}
 function publicKey(key){if(typeof key!=="string")return false;if(key.startsWith("sb_publishable_"))return true;try{const payload=key.split(".")[1];return JSON.parse(atob(payload.replace(/-/g,"+").replace(/_/g,"/"))).role==="anon"}catch{return false}}
 if(!/^https:\/\/[a-z\d-]+\.supabase\.co\/?$/i.test(config.supabaseUrl||"")||!publicKey(config.supabaseKey)){
  panel.innerHTML=brand+'<h1>Einrichtung</h1><p>Verbinde QuestFit einmalig mit deiner Supabase-Datenbank.</p><ol class="setup-steps"><li>Supabase-Projekt erstellen.</li><li><code>supabase/setup.sql</code> im SQL Editor ausführen.</li><li>Project URL und Publishable Key in <code>config.js</code> eintragen.</li><li>Auth-URL in Supabase einstellen und die Dateien in GitHub veröffentlichen.</li></ol><p class="panel-note">Die genaue Anleitung steht in der README.md. Verwende niemals einen geheimen Schlüssel im Repository.</p>';
  return
 }
 if(!window.supabase?.createClient){showError("Die Supabase-Bibliothek konnte nicht geladen werden. Bitte prüfe deine Internetverbindung.");return}
 const client=window.supabase.createClient(config.supabaseUrl,config.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
 let transport, recovery=location.hash.includes("type=recovery");
 client.auth.onAuthStateChange(event=>{if(event==="PASSWORD_RECOVERY")recovery=true});
 function readable(error){const m=String(error?.message||"");if(/invalid login credentials/i.test(m))return "E-Mail-Adresse oder Passwort ist falsch.";if(/email not confirmed/i.test(m))return "Bitte bestätige zuerst deine E-Mail-Adresse.";if(/rate limit/i.test(m))return "Zu viele Versuche. Bitte warte etwas.";if(/password.*(least|weak|length)/i.test(m))return "Bitte verwende ein längeres, sicheres Passwort.";if(/sending|smtp|email address.*authorized/i.test(m))return "Der E-Mail-Versand ist noch nicht eingerichtet. Prüfe SMTP oder nutze GitHub-Login.";return "Die Aktion ist fehlgeschlagen. Prüfe deine Angaben und versuche es erneut."}
 function authView(mode="login",notice=""){
  const signup=mode==="signup",reset=mode==="reset",change=mode==="change";
  panel.innerHTML=brand+'<h1>'+(change?"Neues Passwort":reset?"Passwort vergessen":signup?"Konto erstellen":"Dein Abenteuer")+'</h1><p class="panel-note">'+(change?"Lege ein neues Passwort fest.":reset?"Wir senden dir einen Link zum Zurücksetzen deines Passworts.":signup?"Erstelle ein eigenes Konto für deine Quests und Fortschritte.":"Melde dich an, um deinen Spielstand auf jedem Gerät zu öffnen.")+'</p><form id="auth-form" style="margin-top:20px">'+(change?"":'<div class="field"><label for="auth-email">E-Mail-Adresse</label><input id="auth-email" name="email" type="email" autocomplete="email" required></div>')+(reset?"":'<div class="field"><label for="auth-password">Passwort</label><input id="auth-password" name="password" type="password" autocomplete="'+(change||signup?"new-password":"current-password")+'" '+(change||signup?'minlength="8"':"")+' required></div>')+'<button class="button primary wide" type="submit">'+(change?"Passwort speichern":reset?"Link anfordern":signup?"Registrieren":"Anmelden")+'</button></form><p class="warning auth-message" id="auth-message" role="status">'+esc(notice)+'</p>'+(change?"":'<div class="auth-links"><button class="textlink" id="auth-switch">'+(signup||reset?"Zur Anmeldung":"Konto erstellen")+'</button>'+(!signup&&!reset?'<button class="textlink" id="forgot">Passwort vergessen?</button>':"")+'</div>')+(!reset&&!change&&config.enableGitHubLogin?'<hr class="sep"><button class="button wide" id="github-login">Mit GitHub anmelden</button>':"");
  $("#auth-switch")?.addEventListener("click",()=>authView(signup||reset?"login":"signup"));
  $("#forgot")?.addEventListener("click",()=>authView("reset"));
  $("#github-login")?.addEventListener("click",async()=>{
   try{const {error}=await client.auth.signInWithOAuth({provider:"github",options:{redirectTo:root()}});if(error)throw error}catch(error){$("#auth-message").textContent=readable(error)}
  });
  $("#auth-form").addEventListener("submit",async e=>{
   e.preventDefault();const button=e.target.querySelector("button"),d=Object.fromEntries(new FormData(e.target));button.disabled=true;$("#auth-message").textContent="Bitte warten …";
   try{
    if(change){const {error}=await client.auth.updateUser({password:d.password});if(error)throw error;await client.auth.signOut({scope:"local"});location.replace(root());return}
    if(reset){const {error}=await client.auth.resetPasswordForEmail(d.email,{redirectTo:root()});if(error)throw error;authView("login","Wenn die Adresse registriert ist, erhältst du einen Link per E-Mail.");return}
    const result=signup?await client.auth.signUp({email:d.email,password:d.password,options:{emailRedirectTo:root()}}):await client.auth.signInWithPassword({email:d.email,password:d.password});
    if(result.error)throw result.error;
    if(result.data.session){location.replace(root());return}
    authView("login","Bitte bestätige deine E-Mail-Adresse und melde dich danach an.");
   }catch(error){$("#auth-message").textContent=readable(error);button.disabled=false}
  });
 }
 function begin(info,candidate=null,initialProfile=null){
  window.QF_REMOTE={state:info.state,revision:info.revision,transport,candidate,initialProfile:initialProfile??info.state?.profile??candidate?.profile,showApp,showError};
  if(!window.QF_REMOTE.initialProfile){showError("Kein gültiges Profil gefunden.");return}
  const script=document.createElement("script");script.src="./app.js?v=3.1.1";script.onerror=()=>showError("Die Anwendung konnte nicht geladen werden.");document.body.appendChild(script)
 }
 try{
  const {data:sessionInfo,error:sessionError}=await client.auth.getSession();if(sessionError)throw sessionError;
  if(recovery&&sessionInfo.session){authView("change");return}
  if(!sessionInfo.session){authView("login");return}
  const {data:authInfo,error:authError}=await client.auth.getUser();if(authError||!authInfo.user)throw authError||Error("Anmeldung abgelaufen");
  const user=authInfo.user;
  transport={
   async get(){const {data,error}=await client.from("questfit_states").select("state_json,revision").eq("user_id",user.id).maybeSingle();if(error)throw error;return {state:data?.state_json??null,revision:Number(data?.revision??0),name:user.user_metadata?.full_name??user.user_metadata?.user_name??""}},
   async save(revision,state){const {data,error}=await client.rpc("save_questfit_state",{p_revision:revision,p_state:state});if(error)throw error;if(data===null)return {conflict:true};const next=Number(data);if(!Number.isSafeInteger(next)||next<=revision)throw Error("Ungültige Serverrevision");return {revision:next}},
   async signOut(){const {error}=await client.auth.signOut({scope:"local"});if(error)throw error}
  };
  const info=await transport.get();
  if(info.state){begin(info);return}
  panel.innerHTML=brand+'<h1>Dein Abenteuer</h1><p class="panel-note">Erstelle deinen persönlichen Spielstand. Deine Angaben sind nur in deinem eigenen Konto sichtbar.</p><form id="profile-form"><div class="field"><label for="profile-name">Spielername</label><input id="profile-name" name="name" required maxlength="40" placeholder="Dein Name" value="'+esc(String(info.name||"").slice(0,40))+'"></div><div class="form-grid"><div class="field"><label for="profile-start">Startgewicht (kg)</label><input id="profile-start" name="start" type="number" min="20" max="500" step=".1" required></div><div class="field"><label for="profile-target">Persönliches Ziel (kg)</label><input id="profile-target" name="target" type="number" min="20" max="500" step=".1" required></div></div><button class="button primary wide" type="submit">Abenteuer starten</button></form><hr class="sep"><p class="panel-note">Schon einen Spielstand? Importiere ein QuestFit-Backup (auch aus Version 1 oder 2).</p><div class="backup-row"><button class="button" id="import-backup">Backup auswählen</button><button class="button subtle" id="profile-logout">Abmelden</button></div><input id="import-file-start" type="file" accept=".json,application/json" hidden><p id="start-error" class="warning" role="status"></p>';
  $("#profile-form").addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));begin(info,null,{name:d.name.trim()||"Spieler",start:Number(d.start),target:Number(d.target)})});
  $("#profile-logout").addEventListener("click",async()=>{try{await transport.signOut();location.replace(root())}catch{$("#start-error").textContent="Abmelden fehlgeschlagen."}});
  $("#import-backup").addEventListener("click",()=>$("#import-file-start").click());
  $("#import-file-start").addEventListener("change",async e=>{try{const file=e.target.files[0];if(!file||file.size>8000000)throw Error();const candidate=JSON.parse(await file.text());if(!candidate?.profile||![1,2,3].includes(candidate.version))throw Error();if(confirm("Dieses Backup in deinem Online-Konto speichern?"))begin(info,candidate)}catch{$("#start-error").textContent="Das ist kein kompatibles QuestFit-Backup."}});
 }catch{showError("Der Spielstand konnte nicht geladen werden. Prüfe die Anmeldung, Netzwerkverbindung und die Einrichtung in Supabase. Deine gespeicherten Daten bleiben unverändert.")}
})();
