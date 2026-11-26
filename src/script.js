const card = document.getElementById('anime');

const getResponse = async () => {
    try {
        const response = await fetch('https://api.jikan.moe/v4/anime');
        const json = await response.json();

        // Jikan returns an array under `data`; pick the first anime.
        const data = json.data[0];

        // Image
        const img = card.querySelector('img');
        img.src = data.images.jpg.large_image_url;

        // Title: find the entry whose type is "Default", use its title.
        const defaultTitle = data.title;
        const titleEl = card.querySelector('h3');
        titleEl.textContent = defaultTitle;

        // Description
        const descEl = card.querySelector('p');
        descEl.textContent = data.synopsis;

        console.log(data);

        console.log(data.title);
    } catch (error) {
        console.error('Error:', error);
    }
};

getResponse();
