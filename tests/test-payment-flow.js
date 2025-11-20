const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');

(async function(){
  // Load the HTML for order-summary to get the form markup
  const html = fs.readFileSync(path.resolve(__dirname, '..', 'pages', 'user', 'order-summary.html'), 'utf8');
  const dom = new JSDOM(html, { runScripts: 'dangerously', resources: 'usable' });
  const { window } = dom;
  // make localStorage/sessionStorage available
  window.localStorage = window.localStorage || new (require('node-localstorage').LocalStorage)('./tmp-local');
  window.sessionStorage = window.sessionStorage || new (require('node-localstorage').LocalStorage)('./tmp-session');

  // Load required scripts in order (utils, toast, order-summary)
  const scripts = [
    path.resolve(__dirname, '..', 'assets', 'js', 'utils.js'),
    path.resolve(__dirname, '..', 'assets', 'js', 'toast.js'),
    path.resolve(__dirname, '..', 'assets', 'js', 'order-summary.js')
  ];

  for (const s of scripts) {
    const code = fs.readFileSync(s, 'utf8');
    const scriptEl = dom.window.document.createElement('script');
    scriptEl.textContent = code;
    dom.window.document.body.appendChild(scriptEl);
    // allow scripts to execute
    await new Promise(r => setTimeout(r, 50));
  }

  // Setup a sample cart
  dom.window.localStorage.setItem('cart', JSON.stringify([{ id: 1, name: 'Chicken', price: 159, quantity: 1, image: 'chicken.avif' }]));

  // Simulate selecting gcash and submitting the gcash form
  dom.window.selectedPaymentMethod = 'gcash';
  const gcashForm = dom.window.document.getElementById('gcashForm');
  dom.window.document.getElementById('gcashNumber').value = '09123456789';

  // Call processPaymentSubmission via dispatching the submit event
  const submitEvent = new dom.window.Event('submit', { bubbles: true, cancelable: true });
  const handled = gcashForm.dispatchEvent(submitEvent);

  // Wait for processing simulation to run (3s + small margin)
  await new Promise(r => setTimeout(r, 4200));

  const orders = JSON.parse(dom.window.localStorage.getItem('orders') || '[]');
  if (!orders.length) {
    console.error('Test failed: no orders saved');
    process.exit(2);
  }
  const last = orders[orders.length-1];
  console.log('Saved order:', { id: last.id, paid: last.paid, paymentMethod: last.paymentMethod });
  if (!last.paid || last.paymentMethod !== 'GCash') {
    console.error('Test failed: payment flags incorrect', last);
    process.exit(3);
  }

  console.log('Test passed');
  process.exit(0);
})();
