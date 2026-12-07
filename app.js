const months = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const newsletters = [...window.newsletters].sort((a, b) => b.date.localeCompare(a.date));
const archive = document.querySelector('#archive');
const year = document.querySelector('#year');
const month = document.querySelector('#month');
const list = document.querySelector('#issues');
const count = document.querySelector('#count');
const reader = document.querySelector('#reader');
const readerTitle = document.querySelector('#reader-title');
const readerContent = document.querySelector('#reader-content');
const adjacent = document.querySelector('#adjacent');
const hero = document.querySelector('.hero');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href, className) {
  const node = element('a', text, className);
  node.href = href;
  return node;
}

function issueDate(issue) {
  const [year, month] = issue.date.split('-');
  return months[Number(month) - 1] + ' ' + year;
}

for (const value of new Set(newsletters.map(issue => issue.date.slice(0, 4)))) {
  year.add(new Option(value, value));
}
months.forEach((name, index) => month.add(new Option(name, String(index + 1).padStart(2, '0'))));

function renderArchive() {
  const matches = newsletters.filter(issue => {
    const [issueYear, issueMonth] = issue.date.split('-');
    return (!year.value || year.value === issueYear) && (!month.value || month.value === issueMonth);
  });
  count.textContent = matches.length === 1 ? 'גיליון אחד' : matches.length + ' גיליונות';
  list.replaceChildren();
  if (!matches.length) {
    const reset = element('button', 'איפוס הסינון');
    reset.addEventListener('click', () => {
      year.value = '';
      month.value = '';
      renderArchive();
      year.focus();
    });
    const empty = element('div', '', 'empty');
    empty.append(element('p', 'אין גיליונות לחודש ולשנה שנבחרו.'), reset);
    list.append(empty);
    return;
  }
  for (const issue of matches) {
    const card = element('article', '', 'card');
    const date = element('div', '', issue.theme ? 'date ' + issue.theme : 'date');
    const [monthName, yearName] = issueDate(issue).split(' ');
    date.append(element('strong', monthName), element('span', yearName));
    const content = element('div', '', 'card-content');
    content.append(element('h3', issue.title), element('p', issue.description));
    const open = link('לקריאת הגיליון', '#issue=' + issue.id, 'open');
    open.setAttribute('aria-label', 'לקריאת הגיליון של ' + issueDate(issue));
    card.append(date, content, open);
    list.append(card);
  }
}

function renderRoute() {
  const hash = location.hash;
  const index = newsletters.findIndex(issue => hash === '#issue=' + issue.id);
  const issue = newsletters[index];
  archive.hidden = hero.hidden = Boolean(issue);
  reader.hidden = !issue;
  if (!issue) {
    readerContent.replaceChildren();
    document.title = 'ארכיון הניוזלטרים | היחידה לקידום איכות ההוראה והלמידה';
    if (hash === '#archive') archive.scrollIntoView();
    return;
  }
  readerTitle.textContent = 'ניוזלטר ' + issueDate(issue);
  document.title = readerTitle.textContent + ' | ארכיון הניוזלטרים';
  adjacent.replaceChildren();
  for (const [neighbor, label] of [[newsletters[index - 1], 'גיליון חדש יותר'], [newsletters[index + 1], 'גיליון קודם']]) {
    if (neighbor) adjacent.append(link(label + ' · ' + issueDate(neighbor), '#issue=' + neighbor.id));
  }
  const url = new URL(issue.reader, location.href);
  const fallback = link('פתיחת הגיליון בחלון נפרד', url.href, 'full-issue');
  fallback.target = '_blank';
  fallback.rel = 'noopener noreferrer';
  if (url.origin === location.origin) {
    const frame = element('iframe', '', 'newsletter-frame');
    frame.title = readerTitle.textContent;
    frame.src = url.href;
    frame.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
    readerContent.replaceChildren(fallback, frame);
  } else {
    readerContent.replaceChildren(fallback);
  }
  window.scrollTo(0, 0);
  readerTitle.focus({ preventScroll: true });
}

year.addEventListener('change', renderArchive);
month.addEventListener('change', renderArchive);
window.addEventListener('hashchange', renderRoute);
renderArchive();
renderRoute();
