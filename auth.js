import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,onAuthStateChanged,createUserWithEmailAndPassword,
  signInWithEmailAndPassword,sendPasswordResetEmail,sendEmailVerification,
  updateProfile,signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

const app=initializeApp({
  apiKey:'AIzaSyCTP9S-lv16H2nXGx_kmj1ToelS8d4C_Jk',
  authDomain:'luxe-marketplace-f5a32.firebaseapp.com',
  projectId:'luxe-marketplace-f5a32',
  storageBucket:'luxe-marketplace-f5a32.firebasestorage.app',
  messagingSenderId:'1059502568373',
  appId:'1:1059502568373:web:7ad8ca8f518c2c02d1dffc',
  measurementId:'G-E3XL8FL8WY'
});
const auth=getAuth(app),$=id=>document.getElementById(id);
let mode='login',confirmation=null,recaptcha=null,loading=false;

const style=document.createElement('style');
style.textContent=`
#luxe-auth{display:none;position:fixed;inset:0;z-index:99999;background:#071a30bb;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#luxe-auth.open{display:flex}
.la-card{width:min(460px,100%);max-height:calc(100vh - 24px);max-height:calc(100dvh - max(24px,env(safe-area-inset-top) + env(safe-area-inset-bottom) + 24px));overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;background:#fff;border-radius:22px;padding:26px;position:relative;margin:auto;box-shadow:0 24px 80px #071a3040;color:#203047}
.la-field{font-size:16px}
.la-field[hidden]{display:none!important}
@media(max-width:600px){#luxe-auth{align-items:flex-start;padding: max(10px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom))}.la-card{width:100%;max-height:calc(100vh - 20px);max-height:calc(100dvh - max(20px,env(safe-area-inset-top) + env(safe-area-inset-bottom) + 20px));padding:20px 18px;border-radius:18px}.la-card h2{margin-top:8px}.la-tabs{margin:12px 0}.la-field{margin:6px 0 10px;padding:12px}.la-msg{padding-bottom:2px}}
@media(max-height:560px){#luxe-auth{align-items:flex-start}.la-card{margin:auto 0;max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px);padding:16px 18px}.la-card h2{margin:6px 0 4px}.la-card p{margin:6px 0}.la-tabs{margin:8px 0}.la-field{margin:4px 0 8px;padding:10px}.la-action{padding:10px;margin:3px 0}}
.la-card h2{color:#102f57;margin:12px 0 6px}.la-card p{line-height:1.5;color:#66758a}
.la-close{float:right;border:0;background:#f0f3f7;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer}
.la-tabs{display:flex;gap:8px;margin:16px 0}.la-tabs button,.la-action{border:0;border-radius:10px;padding:12px;background:#edf3f9;color:#102f57;font-weight:700;cursor:pointer}
.la-tabs button{flex:1}.la-tabs .active,.la-action.primary{background:#1e5ba6;color:#fff}
.la-field{display:block;width:100%;box-sizing:border-box;padding:13px 14px;border:1px solid #dbe4ee;border-radius:10px;margin:7px 0 12px;font:inherit;color:#203047;background:#fff}
.la-field:focus{outline:2px solid #8bb8e8;border-color:#1e5ba6}
.la-action{width:100%;margin:5px 0}.la-action:disabled{opacity:.55;cursor:wait}
.la-links{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.la-links button,.la-text-button{border:0;background:none;color:#1e5ba6;padding:7px 0;cursor:pointer;font:inherit;font-size:13px}
.la-msg{color:#a12c35;min-height:20px;font-size:13px;line-height:1.45;margin-top:10px}
.la-msg.success{color:#187044}.la-note{font-size:12px;color:#64748b;line-height:1.5}
.la-account{padding:14px;background:#f4f7fb;border-radius:12px;margin:16px 0;overflow-wrap:anywhere}
.la-status{font-size:13px;line-height:1.5;margin:8px 0;color:#52647a}
#la-recaptcha{margin:12px 0;min-height:0}
`;
style.textContent+=`
.la-dashboard{width:min(1040px,100%);max-height:calc(100dvh - 24px);overflow:auto;background:#f6f8fb;border-radius:22px;color:#172b45;box-shadow:0 24px 80px #071a3040}.la-dash-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:22px 26px;background:#fff;border-bottom:1px solid #e7edf4}.la-dash-brand{font-size:20px;font-weight:800;letter-spacing:2px;color:#173b65}.la-dash-head small{display:block;color:#718096;font-size:12px;margin-top:3px}.la-dash-layout{display:grid;grid-template-columns:220px minmax(0,1fr);min-height:510px}.la-dash-nav{padding:22px 14px;background:#fff;border-right:1px solid #e7edf4}.la-dash-nav button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:12px 14px;border-radius:10px;color:#52647a;font:600 14px inherit;cursor:pointer;margin:3px 0}.la-dash-nav button.active{background:#eaf2fb;color:#1e5ba6}.la-dash-main{padding:28px;min-width:0}.la-dash-main h2{margin:0 0 8px;color:#173b65;font-size:25px}.la-dash-muted{color:#718096;font-size:14px;line-height:1.55}.la-dash-welcome{background:linear-gradient(120deg,#173b65,#2870b9);color:white;border-radius:16px;padding:24px;margin:18px 0}.la-dash-welcome h3{font-size:21px;margin:0 0 6px;color:white}.la-dash-welcome p{margin:0;color:#e2edf9;font-size:14px}.la-dash-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:18px}.la-dash-tile,.la-dash-panel{background:#fff;border:1px solid #e7edf4;border-radius:14px;padding:18px;min-width:0}.la-dash-tile strong{display:block;color:#173b65;font-size:15px;margin-bottom:6px}.la-dash-tile span{font-size:13px;color:#718096;overflow-wrap:anywhere}.la-dash-panel{margin-top:16px}.la-dash-row{display:flex;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid #edf1f5;font-size:14px}.la-dash-row:last-child{border-bottom:0}.la-dash-row span:first-child{color:#718096}.la-dash-row strong{color:#263b54;text-align:right;overflow-wrap:anywhere}.la-dash-empty{text-align:center;padding:48px 20px;background:#fff;border:1px dashed #ccd7e4;border-radius:14px;margin-top:20px}.la-dash-empty strong{display:block;color:#173b65;font-size:17px;margin:10px 0 6px}.la-dash-empty p{margin:0;color:#718096;font-size:14px}.la-dash-signout{display:inline-flex!important;align-items:center;justify-content:center;visibility:visible!important;opacity:1!important;position:relative;z-index:3;flex:0 0 auto;border:1px solid #dce5ef;background:#fff;color:#a23c45;border-radius:9px;padding:10px 14px;font-size:14px;font-weight:700;cursor:pointer;white-space:nowrap}.la-dash-head>div:last-child{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;min-width:0}.la-dash-main .la-dash-signout{margin-top:18px;min-height:42px;padding:11px 18px}.la-dash-close{border:0;background:#f0f3f7;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer;color:#263b54}.la-dashboard[hidden]{display:none!important}
@media(max-width:680px){.la-dashboard{width:100%;max-height:calc(100dvh - 20px);border-radius:16px}.la-dash-head{padding:16px}.la-dash-layout{grid-template-columns:1fr;min-height:0}.la-dash-nav{display:flex;gap:6px;overflow-x:auto;padding:10px;border-right:0;border-bottom:1px solid #e7edf4}.la-dash-nav button{white-space:nowrap;width:auto;margin:0;padding:10px 12px}.la-dash-main{padding:18px 14px}.la-dash-main h2{font-size:21px}.la-dash-grid{gap:10px}.la-dash-tile,.la-dash-panel{padding:14px}.la-dash-welcome{padding:19px}}
@media(max-width:380px){.la-dash-grid{grid-template-columns:1fr}.la-dash-head{gap:8px}}
`
#luxe-account-page{display:none;position:fixed;inset:0;z-index:99990;overflow:auto;background:#f6f8fb;overscroll-behavior:contain}
#luxe-account-page.active{display:block}
#luxe-account-page .la-dashboard{width:100%;max-width:none;min-height:100vh;max-height:none;overflow:visible;border-radius:0;box-shadow:none}
#luxe-account-page .la-dash-head{position:sticky;top:0;z-index:2}
#luxe-account-page .la-dash-close{width:auto;border-radius:9px;padding:9px 13px;font-size:13px}
body.luxe-account-route #app{display:none!important}
body.luxe-account-route>header,body.luxe-account-route>footer{display:none!important}
`;document.head.append(style);

const box=document.createElement('div');
box.id='luxe-auth';
box.innerHTML=`
<section class="la-card" role="dialog" aria-modal="true" aria-labelledby="la-title">
  <button class="la-close" type="button" aria-label="Close" onclick="closeLuxeAuth()">×</button>
  <div class="brand">LUXE</div>
  <h2 id="la-title">Welcome back</h2>
  <p id="la-subtitle">Sign in to your LUXE account.</p>
  <div class="la-tabs" id="la-tabs">
    <button type="button" id="la-login-tab" class="active" onclick="laMode('login')">Sign in</button>
    <button type="button" id="la-signup-tab" onclick="laMode('signup')">Create account</button>
  </div>
  <div id="la-form">
    <input class="la-field" id="la-name" autocomplete="name" placeholder="Full name" aria-label="Full name" hidden>
    <input class="la-field" id="la-email" type="email" autocomplete="email" placeholder="Email address" aria-label="Email address">
    <input class="la-field" id="la-password" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password">
    <input class="la-field" id="la-confirm-password" type="password" autocomplete="new-password" placeholder="Confirm password" aria-label="Confirm password" hidden>
    <div class="la-links" id="la-login-links">
      <button type="button" onclick="laReset()">Forgot password?</button>
    </div>
    <button class="la-action primary" id="la-submit" type="button" onclick="laSubmit()">Sign in</button>
    <p class="la-note" id="la-signup-note" hidden>By creating an account, you agree to use a valid email address. We’ll send you a verification link.</p>
  </div>
  <div id="la-reset" hidden>
    <input class="la-field" id="la-reset-email" type="email" autocomplete="email" placeholder="Email address" aria-label="Email address for password reset">
    <button class="la-action primary" type="button" onclick="laSendReset()">Send password reset link</button>
    <button class="la-action" type="button" onclick="laMode('login')">Back to sign in</button>
  </div>
  <div id="la-account" hidden></div>
  <div id="la-dashboard" class="la-dashboard" hidden></div>
  <div class="la-msg" id="la-message" role="status" aria-live="polite"></div>
</section>`;
document.body.append(box);
const accountPage=document.createElement('main');accountPage.id='luxe-account-page';accountPage.setAttribute('aria-label','LUXE My Account');accountPage.append($('la-dashboard'));document.body.append(accountPage);

const msg=(text,success=false)=>{const el=$('la-message');el.textContent=text;el.classList.toggle('success',success)};
const busy=value=>{loading=value;['la-submit'].forEach(id=>{const el=$(id);if(el)el.disabled=value})};
const friendlyError=e=>{
  const code=e?.code||'';
  const messages={
    'auth/email-already-in-use':'This email already has an account. Please sign in.',
    'auth/invalid-email':'Please enter a valid email address.',
    'auth/weak-password':'Use a password with at least 8 characters.',
    'auth/user-not-found':'No account was found for this email.',
    'auth/wrong-password':'The email or password is incorrect.',
    'auth/invalid-credential':'The email or password is incorrect.',
    'auth/too-many-requests':'Too many attempts. Please wait and try again.',
    'auth/popup-closed-by-user':'The Google sign-in window was closed.',
    'auth/popup-blocked':'Your browser blocked the sign-in window. Allow pop-ups and try again.',
    'auth/account-exists-with-different-credential':'An account already exists with this email. Sign in using its original method.',
    'auth/invalid-phone-number':'Enter a valid mobile number with country code.',
    'auth/missing-phone-number':'Enter your mobile number.',
    'auth/invalid-verification-code':'The OTP is incorrect. Please check and try again.',
    'auth/code-expired':'This OTP has expired. Request a new one.',
    'auth/captcha-check-failed':'Security verification failed. Please try again.',
    'auth/network-request-failed':'Network error. Check your internet connection.',
    'auth/operation-not-allowed':'This sign-in method is not enabled in Firebase yet.',
    'auth/requires-recent-login':'Please sign in again and retry this action.',
    'auth/invalid-api-key':'Firebase configuration error. Please contact support.',
    'auth/configuration-not-found':'Email/password sign-in is not configured correctly in Firebase.',
    'auth/internal-error':'Firebase could not complete the request. Please try again.',
    'auth/unauthorized-domain':'This website domain is not authorized in Firebase.',
    'auth/expired-action-code':'This verification or reset link has expired. Request a new one.',
    'auth/invalid-action-code':'This verification or reset link is invalid. Request a new one.'
  };
  return messages[code]||(code?`Request failed (${code}). Please try again or contact support.`:'Something went wrong. Please try again.');
};

const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function accountMarkup(user){
  const email=escapeHTML(user.email||user.phoneNumber||'');
  const displayName=escapeHTML(user.displayName||'Your LUXE account');
  const verified=user.email?user.emailVerified:true;
  return `
    <div class="la-account">
      <strong>${displayName}</strong>
      <div class="la-status">${email}</div>
      <div class="la-status">${user.email?(verified?'Email verified':'Email not verified'): 'Mobile number verified'}</div>
    </div>
    ${user.email&&!verified?'<p class="la-note">Please verify your email to help secure your account. Check your inbox and spam folder.</p><button class="la-action primary" type="button" onclick="laResendVerification()">Resend verification email</button>':''}
    <button class="la-action" type="button" onclick="laLogout()">Sign out</button>`;
}
function showDashboard(user,tab='overview',updateRoute=true){
  if(updateRoute){const target=tab==='overview'?'/account':('/account/'+tab);if(location.pathname!==target)history.pushState({},'',target)}
  document.body.classList.add('luxe-account-route');accountPage.classList.add('active');box.classList.remove('open');
  $('la-title').textContent='My Account';
  $('la-subtitle').textContent='Manage your LUXE account.';
  $('la-tabs').hidden=true;$('la-form').hidden=true;$('la-reset').hidden=true;$('la-account').hidden=true;
  const dash=$('la-dashboard');dash.hidden=false;
  const name=escapeHTML(user.displayName||'LUXE Customer');
  const email=escapeHTML(user.email||'');
  const created=user.metadata?.creationTime?new Date(user.metadata.creationTime).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}):'—';
  const verified=user.emailVerified?'Verified':'Not verified';
  const nav=(key,label)=>`<button type="button" class="${tab===key?'active':''}" onclick="laDashboardTab('${key}')">${label}</button>`;
  let content='';
  if(tab==='profile')content=`<h2>My Profile</h2><p class="la-dash-muted">Your personal account information.</p><div class="la-dash-panel"><div class="la-dash-row"><span>Full name</span><strong>${name}</strong></div><div class="la-dash-row"><span>Email address</span><strong>${email||'Not available'}</strong></div><div class="la-dash-row"><span>Email status</span><strong>${verified}</strong></div><div class="la-dash-row"><span>Member since</span><strong>${created}</strong></div></div>${user.email&&!user.emailVerified?'<button class="la-action primary" type="button" onclick="laResendVerification()">Resend verification email</button>':''}`;
  else if(tab==='orders')content=`<h2>My Orders</h2><p class="la-dash-muted">View your LUXE purchase history and order updates.</p><div class="la-dash-empty"><div style="font-size:30px">▤</div><strong>No orders to display</strong><p>Your orders will appear here when they are available in your account.</p></div>`;
  else content=`<h2>My Account</h2><p class="la-dash-muted">Welcome to your personal LUXE dashboard.</p><div class="la-dash-welcome"><h3>Hello, ${name}</h3><p>Welcome back. Your account is ready.</p></div><div class="la-dash-grid"><div class="la-dash-tile"><strong>My Profile</strong><span>${email||'Account details'} · ${verified}</span></div><div class="la-dash-tile"><strong>My Orders</strong><span>View your purchase history and updates</span></div></div><div class="la-dash-panel"><div class="la-dash-row"><span>Account email</span><strong>${email||'Not available'}</strong></div><div class="la-dash-row"><span>Member since</span><strong>${created}</strong></div></div>`;
  dash.innerHTML=`<header class="la-dash-head"><div><div class="la-dash-brand">LUXE</div><small>MY ACCOUNT DASHBOARD</small></div><div style="display:flex;align-items:center;gap:10px"><button class="la-dash-signout" type="button" onclick="laLogout()">Sign out</button><button class="la-dash-close" type="button" aria-label="Close" onclick="laAccountHome()">Continue shopping</button></div></header><div class="la-dash-layout"><nav class="la-dash-nav">${nav('overview','Overview')}${nav('profile','My Profile')}${nav('orders','My Orders')}</nav><main class="la-dash-main">${content}<div class="la-dash-panel" style="margin-top:20px"><strong style="display:block;color:#173b65;margin-bottom:8px">Account session</strong><p class="la-dash-muted" style="margin:0 0 8px">Sign out securely from this device.</p><button class="la-dash-signout" type="button" onclick="laLogout()">Sign out</button></div></main></div>`;
}
window.laDashboardTab=tab=>{if(auth.currentUser)showDashboard(auth.currentUser,tab)};
window.laAccountHome=()=>{history.pushState({},'', '/');accountPage.classList.remove('active');document.body.classList.remove('luxe-account-route');};
const routeAccount=()=>{const p=location.pathname.replace(/\/+$/,'')||'/';if(p==='/account'||p==='/account/profile'||p==='/account/orders'){const tab=p.endsWith('/profile')?'profile':p.endsWith('/orders')?'orders':'overview';if(auth.currentUser)showDashboard(auth.currentUser,tab,false);else{accountPage.classList.remove('active');document.body.classList.remove('luxe-account-route');box.classList.add('open');laMode('login');msg('Please sign in to view your account.')}}else{accountPage.classList.remove('active');document.body.classList.remove('luxe-account-route')}};window.addEventListener('popstate',routeAccount);
function showAccount(user){showDashboard(user,'overview')}
function resetViews(){
  $('la-tabs').hidden=false;$('la-form').hidden=false;$('la-reset').hidden=true;
  $('la-account').hidden=true;$('la-dashboard').hidden=true;
  $('la-login-links').hidden=false;$('la-signup-note').hidden=true;
}
window.openLuxeAuth=()=>{
  box.classList.add('open');msg('');
  if(auth.currentUser)showDashboard(auth.currentUser);else laMode('login');
};
window.closeLuxeAuth=()=>box.classList.remove('open');
window.laMode=m=>{
  if(auth.currentUser){showDashboard(auth.currentUser);return;}
  mode=m;resetViews();$('la-name').hidden=m!=='signup';
  $('la-confirm-password').hidden=m!=='signup';
  $('la-password').autocomplete=m==='signup'?'new-password':'current-password';
  $('la-title').textContent=m==='signup'?'Create your account':'Welcome back';
  $('la-subtitle').textContent=m==='signup'?'Join LUXE and create your account.':'Sign in to your LUXE account.';
  $('la-submit').textContent=m==='signup'?'Create account':'Sign in';
  $('la-login-tab').classList.toggle('active',m==='login');
  $('la-signup-tab').classList.toggle('active',m==='signup');
  $('la-login-links').hidden=m!=='login';
  $('la-signup-note').hidden=m!=='signup';
  $('la-email').value='';$('la-password').value='';$('la-confirm-password').value='';$('la-name').value='';
  msg('');
};
window.laSubmit=async()=>{
  if(loading)return;
  const email=$('la-email').value.trim().toLowerCase(),password=$('la-password').value;
  try{
    if(!email||!password)throw Error('Enter your email address and password.');
    if(mode==='signup'){
      const name=$('la-name').value.trim(),confirm=$('la-confirm-password').value;
      if(!name)throw Error('Enter your full name.');
      if(password.length<8)throw Error('Password must contain at least 8 characters.');
      if(password!==confirm)throw Error('Passwords do not match.');
      busy(true);
      const credential=await createUserWithEmailAndPassword(auth,email,password);
      let profileSaved=true;
      try{await updateProfile(credential.user,{displayName:name})}catch(profileError){profileSaved=false}
      let verificationSent=true;
      try{await sendEmailVerification(credential.user)}catch(verificationError){verificationSent=false}
      showAccount(auth.currentUser||credential.user);
      msg(!profileSaved?'Account created. Your profile name could not be saved; you can update it later.':!verificationSent?'Account created, but the verification email could not be sent. Use Resend verification email from your account.':'Account created. A verification link has been sent to your email.',profileSaved&&verificationSent);
    }else{
      busy(true);const credential=await signInWithEmailAndPassword(auth,email,password);showDashboard(credential.user);msg('You are signed in successfully.',true);
    }
  }catch(e){msg(e.message?.startsWith('Enter ')||e.message?.startsWith('Password')||e.message?.startsWith('Passwords')?e.message:friendlyError(e))}
  finally{busy(false)}
};
window.laReset=()=>{
  resetViews();$('la-tabs').hidden=true;$('la-form').hidden=true;$('la-reset').hidden=false;
  $('la-title').textContent='Reset your password';
  $('la-subtitle').textContent='We’ll email you a secure link to choose a new password.';
  $('la-reset-email').value=$('la-email').value.trim();msg('');
};
window.laSendReset=async()=>{
  const email=$('la-reset-email').value.trim();
  try{if(!email)throw Error('Enter your email address.');busy(true);await sendPasswordResetEmail(auth,email);msg('If an account exists for this address, a password reset email has been sent.',true)}
  catch(e){msg(e.message==='Enter your email address.'?e.message:friendlyError(e))}
  finally{busy(false)}
};
window.laResendVerification=async()=>{
  try{if(!auth.currentUser)throw Error('Please sign in again.');busy(true);await sendEmailVerification(auth.currentUser);msg('A new verification link has been sent.',true)}
  catch(e){msg(friendlyError(e))}
  finally{busy(false)}
};
window.laLogout=async()=>{
  try{await signOut(auth);history.replaceState({},'', '/');accountPage.classList.remove('active');document.body.classList.remove('luxe-account-route');closeLuxeAuth();laMode('login')}
  catch(e){msg(friendlyError(e))}
};
onAuthStateChanged(auth,user=>{
  const b=document.querySelector('.actions button[aria-label="Account"],.actions button[aria-label="Sign in or account"],.actions button[aria-label="My account"]');
  if(b){b.onclick=window.openLuxeAuth;b.setAttribute('aria-label',user?'My account':'Sign in or account');b.setAttribute('title',user?'My account':'Sign in');}
  if(user){if(location.pathname.startsWith('/account'))routeAccount();else if(box.classList.contains('open'))showDashboard(user)}else{accountPage.classList.remove('active');document.body.classList.remove('luxe-account-route');if(box.classList.contains('open'))laMode('login')}
});
box.addEventListener('click',e=>{if(e.target===box)closeLuxeAuth()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('open'))closeLuxeAuth()});
document.addEventListener('click',event=>{
  const target=event.target?.closest?.('.actions button[aria-label="Account"],.actions button[aria-label="Sign in or account"],.actions button[aria-label="My account"],.mobile-nav a[href="#account"],a[href="#account"]');
  if(!target)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(location.hash==='#account')history.replaceState(null,'',location.pathname+location.search);
  if(auth.currentUser){history.pushState({},'', '/account');routeAccount()}else window.openLuxeAuth();
},true);
const openAccountRoute=()=>{if(location.hash==='#account'){history.replaceState({},'', '/account');routeAccount()}};
window.addEventListener('hashchange',openAccountRoute);
if(location.hash==='#account')history.replaceState({},'', '/account');
setTimeout(routeAccount,0);
