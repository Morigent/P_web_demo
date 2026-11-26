const input = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const resultsContainer = document.getElementById('resultsContainer');
const statusMessage = document.getElementById('statusMessage');

const auraMap = {
    energy: {
        label: 'High Energy',
        genre: 'Action'
    },
    melancholy: {
        label: 'Melancholy',
        genre: 'Drama'
    },
    binge: {
        label: 'Binge Mode',
        genre: 'Sci-Fi'
    },
};

async function search() {
    const query = input.value.trim();

    showLoading(`Searching for "${query}"…`);

    if (!query) return;

    try {
        const response = await fetch(`https://api.tvmaze.com/search/shows?q=anime${encodeURIComponent(query)}`);
        const json = await response.json();
        if (json === null || !json.data || json.data.length === 0) {
            showError(`No results found for "${query}". Please try a different search term.`);
            return;
        }
        displayResults(json.data || []);
    } catch (error) {
        console.error('Error:', error);
    }
}

searchButton.addEventListener('click', search);
input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') search();
});

document.querySelectorAll('[data-aura]').forEach((button) => {
    button.addEventListener('click', () => discoverByAura(button.dataset.aura));
});

async function discoverByAura(aura) {
    const config = auraMap[aura];
    if (!config) return;

    showLoading(`Discovering ${config.label} anime…`);

    try {
        const response = await fetch(`https://api.jikan.moe/v4/anime`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        json.data = json.data.filter(anime => anime.genres.some(genre => genre.name === config.genre));
        displayResults(json.data || []);
    } catch (error) {
        showError(`Failed to fetch "${config.label}" anime. Please try again.`);
        console.error('Error:', error);
    }
}

function showLoading(text) {
    resultsContainer.innerHTML = '';
    statusMessage.replaceChildren();
    statusMessage.className = 'text-center py-4';
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    statusMessage.append(spinner, document.createTextNode(text));
}

function showError(text) {
    resultsContainer.innerHTML = '';
    statusMessage.replaceChildren();
    statusMessage.className = 'text-center py-4 status-error';
    statusMessage.textContent = text;
}

function clearStatus() {
    statusMessage.replaceChildren();
    statusMessage.className = '';
}

function displayResults(results) {
    clearStatus();
    resultsContainer.innerHTML = '';
    results.forEach((result) => {
        const card = document.createElement('div');
        card.className = 'bg-gray-200 rounded-lg shadow-lg p-4';

        const img = document.createElement('img');
        img.src = result.images?.jpg?.large_image_url ?? result.images?.jpg?.small_image_url ?? '';
        img.alt = result.title ?? 'Anime';
        img.className = 'rounded-lg mb-4 h-48 w-full object-cover';

        const title = document.createElement('h3');
        title.textContent = result.title ?? '';
        title.className = 'text-xl font-bold mb-2 text-center';

        const synopsis = document.createElement('p');
        synopsis.textContent = result.synopsis ?? '';
        synopsis.className = 'text-gray-600 text-center deskripsi';

        card.append(img, title, synopsis);
        resultsContainer.appendChild(card);
    });
}
