const form = document.getElementById('form');
const search = document.getElementById('search');
const result = document.getElementById('result');
const more = document.getElementById('more');
const controls = document.getElementById('controls');
const backBtn = document.getElementById('back-btn');

const apiURL = 'https://api.lyrics.ovh';
let currentData = null;

async function searchSongs(term) {
  const res = await fetch(`${apiURL}/suggest/${term}`);
  const data = await res.json();
  
  currentData = data;
  controls.classList.add('hidden');
  showDataSafe(data);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const searchTerm = search.value.trim();

  if (!searchTerm) {
    alert('Please type in a search term');
  } else {
    searchSongs(searchTerm);
  }
});

function showDataSafe(lyrics) {
  result.innerHTML = '';
  more.innerHTML = '';

  const ul = document.createElement('ul');
  ul.className = 'songs';

  lyrics.data.forEach((song) => {
    const li = document.createElement('li');
    li.dataset.artist = song.artist.name;
    li.dataset.songtitle = song.title;

    const strong = document.createElement('strong');
    strong.textContent = song.artist.name;

    li.appendChild(strong);
    li.appendChild(document.createTextNode(` - ${song.title}`));
    ul.appendChild(li);
  });

  result.appendChild(ul);

  if (lyrics.prev || lyrics.next) {
    if (lyrics.prev) {
      const prevButton = document.createElement('button');
      prevButton.className = 'btn';
      prevButton.textContent = 'Prev';
      prevButton.addEventListener('click', () => getMoreSongs(lyrics.prev));
      more.appendChild(prevButton);
    }

    if (lyrics.next) {
      const nextButton = document.createElement('button');
      nextButton.className = 'btn';
      nextButton.textContent = 'Next';
      nextButton.addEventListener('click', () => getMoreSongs(lyrics.next));
      more.appendChild(nextButton);
    }
  }
}

async function getMoreSongs(url) {
  const res = await fetch(url);
  const data = await res.json();
  currentData = data;
  showDataSafe(data);
}

result.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  
  if (li && li.dataset.artist) {
    const artist = li.dataset.artist;
    const songTitle = li.dataset.songtitle;
    getLyricsSafe(artist, songTitle);
  }
});

async function getLyricsSafe(artist, songTitle) {
  const res = await fetch(`${apiURL}/v1/${artist}/${songTitle}`);
  const data = await res.json();

  result.innerHTML = '';
  more.innerHTML = '';
  controls.classList.remove('hidden');

  if (data.error) {
    const errorMessage = document.createElement('p');
    errorMessage.textContent = data.error;
    result.append(errorMessage);
    return;
  }

  const heading = document.createElement('h2');
  const strong = document.createElement('strong');
  strong.textContent = artist;

  heading.append(strong, ` - ${songTitle}`);
  result.append(heading);

  const span = document.createElement('span');
  span.className = 'lyrics-text';
  const lines = data.lyrics.split(/\r\n|\r|\n/);
  
  lines.forEach((line, index) => {
    span.append(line);
    if (index < lines.length - 1) {
      span.append(document.createElement('br'));
    }
  });

  result.append(span);
}

backBtn.addEventListener('click', () => {
  controls.classList.add('hidden');
  if (currentData) {
    showDataSafe(currentData);
  } else {
    result.innerHTML = '<p class="placeholder-text">Results will be displayed here</p>';
  }
});