import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth,onAuthStateChanged,createUserWithEmailAndPassword,
  signInWithEmailAndPassword,sendPasswordResetEmail,sendEmailVerification,
  GoogleAuthProvider,signInWithPopup,RecaptchaVerifier,
  signInWithPhoneNumber,updateProfile,signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';

const app=initializeApp({
  apiKey:'AIzaSyCT9P9-lv16H2nXGx_kmj1ToelS8d4C_Jk',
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
document.head.append(style);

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
      <button type="button" onclick="laPhoneMode()">Use mobile OTP</button>
    </div>
    <button class="la-action primary" id="la-submit" type="button" onclick="laSubmit()">Sign in</button>
    <button class="la-action" id="la-google" type="button" onclick="laGoogle()">Continue with Google</button>
    <p class="la-note" id="la-signup-note" hidden>By creating an account, you agree to use a valid email address. We’ll send you a verification link.</p>
  </div>
  <div id="la-reset" hidden>
    <input class="la-field" id="la-reset-email" type="email" autocomplete="email" placeholder="Email address" aria-label="Email address for password reset">
    <button class="la-action primary" type="button" onclick="laSendReset()">Send password reset link</button>
    <button class="la-action" type="button" onclick="laMode('login')">Back to sign in</button>
  </div>
  <div id="la-phone" hidden>
    <input class="la-field" id="la-phone-number" type="tel" autocomplete="tel" placeholder="+91 mobile number" aria-label="Mobile number">
    <div id="la-recaptcha"></div>
    <button class="la-action primary" id="la-send-otp" type="button" onclick="laSendOtp()">Send OTP</button>
    <input class="la-field" id="la-otp" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit SMS OTP" aria-label="SMS verification code" hidden>
    <button class="la-action" id="la-verify-otp" type="button" onclick="laVerifyOtp()" hidden>Verify OTP</button>
    <button class="la-action" type="button" onclick="laPhoneMode(false)">Back</button>
    <p class="la-note">Use your full number with country code, for example +91XXXXXXXXXX.</p>
  </div>
  <div id="la-account" hidden></div>
  <div class="la-msg" id="la-message" role="status" aria-live="polite"></div>
</section>`;
document.body.append(box);

const msg=(text,success=false)=>{const el=$('la-message');el.textContent=text;el.classList.toggle('success',success)};
const busy=value=>{loading=value;['la-submit','la-google','la-send-otp','la-verify-otp'].forEach(id=>{const el=$(id);if(el)el.disabled=value})};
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
    'auth/requires-recent-login':'Please sign in again and retry this action.'
  };
  return messages[code]||'Something went wrong. Please try again.';
};

const escapeHTML=value=>String(value??'').replace(/[&<>\"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[char]));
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
function showAccount(user){
  $('la-title').textContent='Your account';
  $('la-subtitle').textContent='You are signed in to LUXE.';
  $('la-tabs').hidden=true;
  $('la-form').hidden=true;
  $('la-reset').hidden=true;
  $('la-phone').hidden=true;
  $('la-account').hidden=false;
  $('la-account').innerHTML=accountMarkup(user);
}
function resetViews(){
  $('la-tabs').hidden=false;$('la-form').hidden=false;$('la-reset').hidden=true;
  $('la-phone').hidden=true;$('la-account').hidden=true;
  $('la-login-links').hidden=false;$('la-google').hidden=false;$('la-signup-note').hidden=true;
}
window.openLuxeAuth=()=>{
  box.classList.add('open');msg('');
  if(auth.currentUser)showAccount(auth.currentUser);else laMode('login');
};
window.closeLuxeAuth=()=>box.classList.remove('open');
window.laMode=m=>{
  mode=m;resetViews();$('la-name').hidden=m!=='signup';
  $('la-confirm-password').hidden=m!=='signup';
  $('la-password').autocomplete=m==='signup'?'new-password':'current-password';
  $('la-title').textContent=m==='signup'?'Create your account':'Welcome back';
  $('la-subtitle').textContent=m==='signup'?'Join LUXE and create your account.':'Sign in to your LUXE account.';
  $('la-submit').textContent=m==='signup'?'Create account':'Sign in';
  $('la-login-tab').classList.toggle('active',m==='login');
  $('la-signup-tab').classList.toggle('active',m==='signup');
  $('la-login-links').hidden=m!=='login';
  $('la-google').hidden=false;
  $('la-signup-note').hidden=m!=='signup';
  $('la-email').value='';$('la-password').value='';$('la-confirm-password').value='';$('la-name').value='';
  msg('');
};
window.laSubmit=async()=>{
  if(loading)return;
  const email=$('la-email').value.trim(),password=$('la-password').value;
  try{
    if(!email||!password)throw Error('Enter your email address and password.');
    if(mode==='signup'){
      const name=$('la-name').value.trim(),confirm=$('la-confirm-password').value;
      if(!name)throw Error('Enter your full name.');
      if(password.length<8)throw Error('Password must contain at least 8 characters.');
      if(password!==confirm)throw Error('Passwords do not match.');
      busy(true);
      const credential=await createUserWithEmailAndPassword(auth,email,password);
      await updateProfile(credential.user,{displayName:name});
      try{await sendEmailVerification(credential.user);msg('Account created. A verification link has been sent to your email.',true)}
      catch(e){msg('Account created, but the verification email could not be sent. Open your account and try Resend verification email.',false)}
      showAccount(auth.currentUser||credential.user);
    }else{
      busy(true);await signInWithEmailAndPassword(auth,email,password);closeLuxeAuth();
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
window.laGoogle=async()=>{
  try{busy(true);await signInWithPopup(auth,new GoogleAuthProvider());closeLuxeAuth()}
  catch(e){msg(friendlyError(e))}
  finally{busy(false)}
};
window.laPhoneMode=async(v=true)=>{
  msg('');
  if(v){
    $('la-form').hidden=true;$('la-phone').hidden=false;$('la-reset').hidden=true;$('la-tabs').hidden=true;
    $('la-title').textContent='Sign in with mobile';$('la-subtitle').textContent='We’ll send a one-time password by SMS.';
    if(!recaptcha){
      try{recaptcha=new RecaptchaVerifier(auth,'la-recaptcha',{size:'normal'});await recaptcha.render()}
      catch(e){msg(friendlyError(e));if(recaptcha){recaptcha.clear();recaptcha=null}}
    }
  }else{if(recaptcha){recaptcha.clear();recaptcha=null}confirmation=null;laMode('login')}
};
window.laSendOtp=async()=>{
  if(loading)return;
  try{
    const phone=$('la-phone-number').value.trim();
    if(!/^\+[1-9]\d{7,14}$/.test(phone))throw Error('Enter a valid mobile number with country code, such as +91XXXXXXXXXX.');
    if(!recaptcha){recaptcha=new RecaptchaVerifier(auth,'la-recaptcha',{size:'normal'});await recaptcha.render()}
    busy(true);confirmation=await signInWithPhoneNumber(auth,phone,recaptcha);
    $('la-otp').hidden=false;$('la-verify-otp').hidden=false;$('la-send-otp').textContent='Resend OTP';
    msg('OTP sent. Check your phone for the 6-digit code.',true);
  }catch(e){msg(e.message?.startsWith('Enter a valid')?e.message:friendlyError(e));if(recaptcha){recaptcha.clear();recaptcha=null}}
  finally{busy(false)}
};
window.laVerifyOtp=async()=>{
  if(loading)return;
  try{if(!confirmation)throw Error('Request an OTP first.');const otp=$('la-otp').value.trim();if(!/^\d{6}$/.test(otp))throw Error('Enter the 6-digit OTP.');busy(true);await confirmation.confirm(otp);closeLuxeAuth()}
  catch(e){msg(['Request an OTP first.','Enter the 6-digit OTP.'].includes(e.message)?e.message:friendlyError(e))}
  finally{busy(false)}
};
window.laLogout=async()=>{
  try{await signOut(auth);closeLuxeAuth();laMode('login')}
  catch(e){msg(friendlyError(e))}
};
onAuthStateChanged(auth,user=>{
  const b=document.querySelector('.actions button[aria-label="Account"],.actions button[aria-label="Sign in or account"],.actions button[aria-label="My account"]');
  if(b){b.onclick=window.openLuxeAuth;b.setAttribute('aria-label',user?'My account':'Sign in or account');b.setAttribute('title',user?'My account':'Sign in');}
  if(box.classList.contains('open')){if(user)showAccount(user);else laMode('login')}
});
box.addEventListener('click',e=>{if(e.target===box)closeLuxeAuth()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('open'))closeLuxeAuth()});
// Intercept the storefront's legacy account route before its inline click handler.
document.addEventListener('click',event=>{
  const target=event.target?.closest?.('.actions button[aria-label="Account"],.actions button[aria-label="Sign in or account"],.actions button[aria-label="My account"],.mobile-nav a[href="#account"],a[href="#account"]');
  if(!target)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(location.hash==='#account')history.replaceState(null,'',location.pathname+location.search);
  window.openLuxeAuth();
},true);
// Also handle direct visits, browser back/forward and links that set #account without a click.
const openAccountRoute=()=>{
  if(location.hash==='#account')window.openLuxeAuth();
};
window.addEventListener('hashchange',openAccountRoute);
if(location.hash==='#account')setTimeout(openAccountRoute,0);
