/* Firebase admin gate: Google sign-in, শুধু main admin email panel খুলতে পারবে।
   Provider config Firestore admin/providerConfig doc-এ sync হয় (admin-only rules)।
   Config না থাকলে local mode — panel আগের মতো PIN/localStorage-এ চলে। */
(function(root){
"use strict";
var SDK="https://www.gstatic.com/firebasejs/10.14.1/";
var state={configured:false,user:null,isAdmin:false,db:null,auth:null,ready:null};
function loadScript(src){return new Promise(function(res,rej){var s=document.createElement("script");s.src=src;s.onload=res;s.onerror=function(){rej(new Error("Firebase SDK load হয়নি"))};document.head.appendChild(s)})}
function cfg(){var c=root.BABU88_FIREBASE_CONFIG;return(c&&c.apiKey&&c.projectId&&c.authDomain)?c:null}
function init(){
 if(state.ready)return state.ready;
 var c=cfg(); if(!c){state.ready=Promise.resolve(state);return state.ready}
 state.configured=true;
 state.ready=loadScript(SDK+"firebase-app-compat.js")
  .then(function(){return Promise.all([loadScript(SDK+"firebase-auth-compat.js"),loadScript(SDK+"firebase-firestore-compat.js")])})
  .then(function(){
   if(!firebase.apps.length)firebase.initializeApp(c);
   state.auth=firebase.auth(); state.db=firebase.firestore();
   return new Promise(function(res){
    state.auth.onAuthStateChanged(function(u){
     state.user=u;
     state.isAdmin=!!(u&&u.emailVerified&&u.email&&u.email.toLowerCase()===String(root.BABU88_ADMIN_EMAIL||"").toLowerCase());
     if(root.onBabuFirebaseAuth)root.onBabuFirebaseAuth(state);
     res(state);
    });
   });
  });
 return state.ready;
}
function signIn(){return init().then(function(){
 if(!state.configured)throw new Error("Firebase config বসানো হয়নি");
 var p=new firebase.auth.GoogleAuthProvider();
 p.setCustomParameters({login_hint:root.BABU88_ADMIN_EMAIL});
 return state.auth.signInWithPopup(p);
})}
function signOut(){return state.auth?state.auth.signOut():Promise.resolve()}
function docRef(){return state.db.collection("admin").doc("providerConfig")}
function saveProviderConfig(c){if(!state.isAdmin)return Promise.resolve(false);
 return docRef().set({config:c,updatedAt:firebase.firestore.FieldValue.serverTimestamp(),updatedBy:state.user.email},{merge:true}).then(function(){return true})}
function loadProviderConfig(){if(!state.isAdmin)return Promise.resolve(null);
 return docRef().get().then(function(s){return s.exists?(s.data().config||null):null})}
function deleteProviderConfig(){if(!state.isAdmin)return Promise.resolve(false);return docRef().delete().then(function(){return true})}
root.BabuFirebase={init:init,signIn:signIn,signOut:signOut,state:state,deleteProviderConfig:deleteProviderConfig,
 saveProviderConfig:saveProviderConfig,loadProviderConfig:loadProviderConfig};
})(window);
