// Opened by the "Copy code" button in the email. The code is after #, so it is not sent to the website's server.
const code = /^#(\d{6})$/.exec(location.hash)?.[1];
const msg = document.getElementById('msg');
const button = document.getElementById('copy');
history.replaceState(null, '', location.pathname); // take the code out of the address bar

if (code) {
  button.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(code); msg.textContent = 'Copied. Go back and paste it.'; }
    catch { msg.textContent = `Your code: ${code}`; } // browser would not allow copying
  });
} else {
  button.hidden = true;
  msg.textContent = 'No code here. Use the button in your email.';
}
