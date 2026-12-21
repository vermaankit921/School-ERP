// Shared pages outside the administrator layout retain their native prompt.
export function decide(message,action='Continue',mode='confirm') {
  const host = document.getElementById('erp-decision');
  if (!host) return Promise.resolve(window.confirm(message));
  return new Promise(resolve=>{
    host.dispatchEvent(new CustomEvent('decision',{detail:{message,action,mode,resolve}}));
  });
}
