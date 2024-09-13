// Lista filmów Marvela z dodatkowymi informacjami do sortowania i filtrowania
const movies = [
	{
			title: "Iron Man",
			releaseDate: "2008-05-02",
			chronologicalOrder: 3,
			phase: 1,
			icon: "fas fa-robot"
	},
	{
			title: "The Incredible Hulk",
			releaseDate: "2008-06-13",
			chronologicalOrder: 5,
			phase: 1,
			icon: "fas fa-dna"
	},
	{
			title: "Iron Man 2",
			releaseDate: "2010-05-07",
			chronologicalOrder: 4,
			phase: 1,
			icon: "fas fa-robot"
	},
	{
			title: "Thor",
			releaseDate: "2011-05-06",
			chronologicalOrder: 6,
			phase: 1,
			icon: "fas fa-hammer"
	},
	{
			title: "Captain America: The First Avenger",
			releaseDate: "2011-07-22",
			chronologicalOrder: 1,
			phase: 1,
			icon: "fas fa-shield-alt"
	},
	{
			title: "The Avengers",
			releaseDate: "2012-05-04",
			chronologicalOrder: 7,
			phase: 1,
			icon: "fas fa-users"
	},
	{
			title: "Iron Man 3",
			releaseDate: "2013-05-03",
			chronologicalOrder: 8,
			phase: 2,
			icon: "fas fa-robot"
	},
	{
			title: "Thor: The Dark World",
			releaseDate: "2013-11-08",
			chronologicalOrder: 9,
			phase: 2,
			icon: "fas fa-hammer"
	},
	{
			title: "Captain America: The Winter Soldier",
			releaseDate: "2014-04-04",
			chronologicalOrder: 10,
			phase: 2,
			icon: "fas fa-shield-alt"
	},
	{
			title: "Guardians of the Galaxy",
			releaseDate: "2014-08-01",
			chronologicalOrder: 11,
			phase: 2,
			icon: "fas fa-space-shuttle"
	},
	{
			title: "Avengers: Age of Ultron",
			releaseDate: "2015-05-01",
			chronologicalOrder: 13,
			phase: 2,
			icon: "fas fa-robot"
	},
	{
			title: "Ant-Man",
			releaseDate: "2015-07-17",
			chronologicalOrder: 14,
			phase: 2,
			icon: "fas fa-bug"
	},
	{
			title: "Captain America: Civil War",
			releaseDate: "2016-05-06",
			chronologicalOrder: 15,
			phase: 3,
			icon: "fas fa-shield-alt"
	},
	{
			title: "Doctor Strange",
			releaseDate: "2016-11-04",
			chronologicalOrder: 19,
			phase: 3,
			icon: "fas fa-magic"
	},
	{
			title: "Guardians of the Galaxy Vol. 2",
			releaseDate: "2017-05-05",
			chronologicalOrder: 12,
			phase: 3,
			icon: "fas fa-space-shuttle"
	},
	{
			title: "Spider-Man: Homecoming",
			releaseDate: "2017-07-07",
			chronologicalOrder: 18,
			phase: 3,
			icon: "fas fa-spider"
	},
	{
			title: "Thor: Ragnarok",
			releaseDate: "2017-11-03",
			chronologicalOrder: 20,
			phase: 3,
			icon: "fas fa-hammer"
	},
	{
			title: "Black Panther",
			releaseDate: "2018-02-16",
			chronologicalOrder: 17,
			phase: 3,
			icon: "fas fa-paw"
	},
	{
			title: "Avengers: Infinity War",
			releaseDate: "2018-04-27",
			chronologicalOrder: 21,
			phase: 3,
			icon: "fas fa-glove"
	},
	{
			title: "Ant-Man and The Wasp",
			releaseDate: "2018-07-06",
			chronologicalOrder: 16,
			phase: 3,
			icon: "fas fa-bug"
	},
	{
			title: "Captain Marvel",
			releaseDate: "2019-03-08",
			chronologicalOrder: 2,
			phase: 3,
			icon: "fas fa-star"
	},
	{
			title: "Avengers: Endgame",
			releaseDate: "2019-04-26",
			chronologicalOrder: 22,
			phase: 3,
			icon: "fas fa-users"
	},
	{
			title: "Black Widow",
			releaseDate: "2021-07-09",
			chronologicalOrder: 16.5,
			phase: 3,
			icon: "fas fa-user-ninja"
	}
];

// Funkcja do generowania listy filmów
function generateMovieList(sortedMovies) {
	const movieList = document.getElementById('movie-list');
	const watchedCount = document.getElementById('watched-count');
	const totalCount = document.getElementById('total-count');

	movieList.innerHTML = ''; // Czyścimy listę przed ponownym wygenerowaniem
	let watched = 0;
	let total = 0;

	sortedMovies.forEach((movie) => {
			const li = document.createElement('li');

			const checkbox = document.createElement('input');
			checkbox.type = 'checkbox';
			checkbox.id = `movie-${movie.title}`;
			checkbox.checked = getCheckboxState(`movie-${movie.title}`);

			if (checkbox.checked) watched++;

			checkbox.addEventListener('change', () => {
					setCheckboxState(`movie-${movie.title}`, checkbox.checked);
					updateCounter();
					showToast(`"${movie.title}" zostało ${checkbox.checked ? 'odhaczone' : 'odhaczone'}.`);
			});

			const label = document.createElement('label');
			label.htmlFor = `movie-${movie.title}`;

			const icon = document.createElement('i');
			icon.className = movie.icon;

			const movieTitle = document.createElement('span');
			movieTitle.className = 'movie-title';
			movieTitle.textContent = movie.title;

			label.appendChild(icon);
			label.appendChild(movieTitle);

			li.appendChild(checkbox);
			li.appendChild(label);
			movieList.appendChild(li);

			total++;
	});

	watchedCount.textContent = watched;
	totalCount.textContent = total;
}

// Funkcja do aktualizacji licznika
function updateCounter() {
	const checkboxes = document.querySelectorAll('#movie-list input[type="checkbox"]');
	const watchedCount = document.getElementById('watched-count');
	let watched = 0;

	checkboxes.forEach(checkbox => {
			if (checkbox.checked) watched++;
	});

	watchedCount.textContent = watched;
}

// Funkcje do obsługi localStorage
function setCheckboxState(id, state) {
	localStorage.setItem(id, state);
}

function getCheckboxState(id) {
	return localStorage.getItem(id) === 'true';
}

// Funkcja do sortowania i filtrowania filmów
function sortAndFilterMovies(criteria, phase) {
	let filteredMovies = movies.filter(movie => {
			if (phase === 'all') return true;
			return movie.phase === parseInt(phase);
	});

	if (criteria === 'release') {
			filteredMovies.sort((a, b) => new Date(a.releaseDate) - new Date(b.releaseDate));
	} else if (criteria === 'chronological') {
			filteredMovies.sort((a, b) => a.chronologicalOrder - b.chronologicalOrder);
	}

	generateMovieList(filteredMovies);
}

// Funkcja do wyświetlania powiadomień (toast notifications)
function showToast(message) {
	const toast = document.getElementById('toast');
	const toastMessage = document.getElementById('toast-message');
	toastMessage.textContent = message;
	toast.classList.add('show');

	// Ukryj powiadomienie po 3 sekundach
	setTimeout(() => {
			toast.classList.remove('show');
	}, 3000);
}

// Inicjalizacja listy po załadowaniu strony
document.addEventListener('DOMContentLoaded', () => {
	const sortSelect = document.getElementById('sort-select');
	const phaseSelect = document.getElementById('phase-select');

	// Ustawienie domyślnych wartości
	sortSelect.value = 'chronological';
	phaseSelect.value = 'all';
	sortAndFilterMovies('chronological', 'all');

	// Dodanie listenera na zmianę opcji sortowania
	sortSelect.addEventListener('change', () => {
			sortAndFilterMovies(sortSelect.value, phaseSelect.value);
	});

	// Dodanie listenera na zmianę fazy MCU
	phaseSelect.addEventListener('change', () => {
			sortAndFilterMovies(sortSelect.value, phaseSelect.value);
	});
});
