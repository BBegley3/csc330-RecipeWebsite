const $ = selector => document.querySelector(selector);
export let clerk;
let signedInUser = null;

export async function api(url, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  const token = await clerk?.session?.getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.errors?.join('\n') || data.error || `Request failed (${response.status})`);
  return data;
}

function loadScript(src, key) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.crossOrigin = 'anonymous';
    if (key) script.dataset.clerkPublishableKey = key;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Unable to load Clerk. Check your connection and reload.'));
    document.head.append(script);
  });
}

export async function initializeAuth(onUserChange) {
  try {
    const response = await fetch('/config');
    const { clerkPublishableKey: key } = await response.json();
    if (!key || !/^pk_(test|live)_/.test(key)) throw new Error('Clerk is not configured. Set CLERK_PUBLISHABLE_KEY and restart the frontend.');
    const domain = atob(key.split('_')[2]).replace(/\$$/, '');
    if (!/^[a-zA-Z0-9.-]+$/.test(domain)) throw new Error('Invalid Clerk publishable key.');
    await loadScript(`https://${domain}/npm/@clerk/ui@1/dist/ui.browser.js`);
    await loadScript(`https://${domain}/npm/@clerk/clerk-js@6/dist/clerk.browser.js`, key);
    clerk = window.Clerk;
    await clerk.load({ ui: { ClerkUI: window.__internal_ClerkUICtor } });
    $('#login').disabled = false;
    $('#login').addEventListener('click', () => clerk.openSignIn());
    clerk.addListener(({ user }) => {
      $('#login').hidden = Boolean(user);
      $('#auth-status').textContent = user ? 'Signed in' : 'Log in to create or save recipes.';
      if (signedInUser === user?.id) return;
      signedInUser = user?.id;
      if (user) clerk.mountUserButton($('#account'));
      else clerk.unmountUserButton($('#account'));
      onUserChange();
    });
  } catch (error) {
    $('#auth-status').textContent = error.message;
    $('#auth-status').classList.add('error');
  }
}

