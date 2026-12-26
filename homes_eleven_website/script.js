const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('enquiryForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const fields = [
    'Hello Homes Eleven, I would like to make a property enquiry.',
    `Name: ${data.get('name')}`,
    `Mobile: ${data.get('phone')}`,
    `Interested in: ${data.get('interest')}`,
    data.get('location') ? `Preferred location: ${data.get('location')}` : '',
    data.get('budget') ? `Approximate budget: ${data.get('budget')}` : '',
    data.get('message') ? `Additional details: ${data.get('message')}` : ''
  ].filter(Boolean);
  const whatsappUrl = `https://wa.me/918766321346?text=${encodeURIComponent(fields.join('\n'))}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
});
