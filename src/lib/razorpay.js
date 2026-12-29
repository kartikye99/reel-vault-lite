let p = null;
export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (p) return p;
  p = new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => {
      p = null;
      resolve(false);
    };
    document.body.appendChild(s);
  });
  return p;
}
