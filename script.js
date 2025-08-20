// Helper: remove highlights
function clearHighlights(el) {
  const spans = el.querySelectorAll('span.highlight');
  spans.forEach(s => {
    const txt = document.createTextNode(s.textContent);
    s.parentNode.replaceChild(txt, s);
  });
}

// Highlight matches
function applyHighlight(el, term) {
  if (!term) return;
  const regex = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  el.innerHTML = el.textContent.replace(regex, '<span class="highlight">$1</span>');
}

// Toggle topics
function toggleTopicsById(id) {
  const panel = document.getElementById(id);
  if (!panel) return;
  const open = panel.style.display === 'block';
  document.querySelectorAll('.topics').forEach(t => t.style.display = 'none');
  panel.style.display = open ? 'none' : 'block';
}

// Card click
document.querySelectorAll('.course-card').forEach(card => {
  card.addEventListener('click', () => {
    const id = card.getAttribute('data-target');
    toggleTopicsById(id);
    const panel = document.getElementById(id);
    if (panel && panel.style.display === 'block') {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Search
const searchInput = document.getElementById('searchBar');
const clearBtn = document.getElementById('clearSearch');

function runSearch() {
  const term = searchInput.value.trim().toLowerCase();

  document.querySelectorAll('.course-card').forEach(card => {
    card.style.display = '';
    clearHighlights(card);
    const titleSpan = card.querySelector('.title-text');
    if (titleSpan) clearHighlights(titleSpan);
  });
  document.querySelectorAll('.topics').forEach(panel => {
    panel.style.display = 'none';
    panel.querySelectorAll('.topic-text').forEach(tt => clearHighlights(tt));
  });

  if (!term) return;

  const panelsToOpen = new Set();

  document.querySelectorAll('.course-card').forEach(card => {
    const titleEl = card.querySelector('.title-text');
    const title = titleEl ? titleEl.textContent.toLowerCase() : card.textContent.toLowerCase();
    if (title.includes(term)) {
      if (titleEl) applyHighlight(titleEl, term);
      panelsToOpen.add(card.getAttribute('data-target'));
    } else {
      card.dataset.hideIfNoTopicMatch = 'true';
    }
  });

  document.querySelectorAll('.topics').forEach(panel => {
    let anyTopicMatch = false;
    panel.querySelectorAll('a .topic-text').forEach(span => {
      const text = span.textContent.toLowerCase();
      span.parentElement.style.display = '';
      clearHighlights(span);

      if (text.includes(term)) {
        anyTopicMatch = true;
        applyHighlight(span, term);
      } else {
        span.parentElement.style.display = 'none';
      }
    });

    if (anyTopicMatch) {
      panelsToOpen.add(panel.id);
      const card = document.querySelector(`.course-card[data-target="${panel.id}"]`);
      if (card) {
        card.style.display = '';
        if (card.querySelector('.title-text')) {
          applyHighlight(card.querySelector('.title-text'), term);
        }
        card.dataset.hideIfNoTopicMatch = 'false';
      }
    }
  });

  document.querySelectorAll('.course-card').forEach(card => {
    if (card.dataset.hideIfNoTopicMatch === 'true') {
      card.style.display = 'none';
    }
    delete card.dataset.hideIfNoTopicMatch;
  });

  document.querySelectorAll('.topics').forEach(panel => {
    panel.style.display = panelsToOpen.has(panel.id) ? 'block' : 'none';
  });
}

searchInput.addEventListener('input', runSearch);
clearBtn.addEventListener('click', () => {
  searchInput.value = '';
  runSearch();
  searchInput.focus();
});

// Back to top
const topBtn = document.getElementById('topBtn');
window.addEventListener('scroll', () => {
  const y = window.scrollY || document.documentElement.scrollTop;
  topBtn.style.display = y > 120 ? 'block' : 'none';
});
topBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});