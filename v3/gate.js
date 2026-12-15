/*
 * Password screen for the internal review prototype.
 *
 * This only hides the UI from casual visitors: the repository is public, so
 * every file can still be read directly. Do not rely on it for secrets.
 * To change the password, replace HASH with the SHA-256 of the new one:
 *   printf 'new-password' | shasum -a 256
 */
(function () {
  var HASH = '0f68599a28706bbfe77c4b7275be2fa4da0c0c6e959e40ca3c040e7565158d70';
  var KEY = 'gwm-proto-unlocked';

  var unlocked = false;
  try { unlocked = localStorage.getItem(KEY) === HASH; } catch (e) {}
  if (unlocked) return;

  var root = document.documentElement;
  root.style.visibility = 'hidden';

  var css =
    '#gwm-gate{visibility:visible;position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;' +
    'background:rgb(8,8,8);color:#fff;font-family:Montserrat,system-ui,-apple-system,sans-serif}' +
    '#gwm-gate form{width:100%;max-width:340px;display:flex;flex-direction:column;gap:16px;text-align:center}' +
    '#gwm-gate .logo{width:150px;height:32px;margin:0 auto 8px;background:#fff;' +
    '-webkit-mask:url(assets/icons/gwm-logo.svg) center/contain no-repeat;mask:url(assets/icons/gwm-logo.svg) center/contain no-repeat}' +
    '#gwm-gate h1{margin:0;font-size:18px;font-weight:600;letter-spacing:.02em}' +
    '#gwm-gate p{margin:0;font-size:13px;color:rgba(255,255,255,.6)}' +
    '#gwm-gate input{height:48px;padding:0 16px;border:1px solid rgba(255,255,255,.25);border-radius:4px;background:rgba(255,255,255,.06);' +
    'color:#fff;font:inherit;font-size:16px;outline:none}' +
    '#gwm-gate input:focus{border-color:#fff}' +
    '#gwm-gate button{height:48px;border:0;border-radius:4px;background:#fff;color:#080808;font:inherit;font-size:14px;font-weight:600;' +
    'letter-spacing:.08em;text-transform:uppercase;cursor:pointer}' +
    '#gwm-gate .err{min-height:18px;color:#ff6b6b}';

  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ('0' + b.toString(16)).slice(-2);
    }).join('');
  }

  function show() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var gate = document.createElement('div');
    gate.id = 'gwm-gate';
    gate.innerHTML =
      '<form autocomplete="off">' +
      '<div class="logo" aria-hidden="true"></div>' +
      '<h1>Prototype preview</h1>' +
      '<p>Internal review. Enter the password to continue.</p>' +
      '<input type="password" aria-label="Password" placeholder="Password" autofocus>' +
      '<button type="submit">Enter</button>' +
      '<p class="err" role="alert"></p>' +
      '</form>';
    document.body.appendChild(gate);

    var form = gate.querySelector('form');
    var input = gate.querySelector('input');
    var err = gate.querySelector('.err');
    input.focus();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(input.value)).then(function (buf) {
        if (hex(buf) === HASH) {
          try { localStorage.setItem(KEY, HASH); } catch (e2) {}
          gate.remove();
          style.remove();
          root.style.visibility = '';
        } else {
          err.textContent = 'Wrong password';
          input.select();
        }
      });
    });
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
