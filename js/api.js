const API_KEY = 'a02691965975475faecda401dc7faf82';
const BASE_URL = 'https://api.football-data.org/v4/';

const api = {
    async fetch(endpoint, params = {}) {
        const url = new URL(`${BASE_URL}${endpoint}`);
        Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

        try {
            const response = await fetch(url.toString(), {
                method: 'GET',
                headers: {
                    'X-Auth-Token': API_KEY,
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                return await response.json();
            } else {
                const error = await response.json();
                throw new Error(error.message || 'API Error');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            throw error;
        }
    },

    getMatches(leagueCode) {
        return this.fetch(`competitions/${leagueCode}/matches`, { status: 'SCHEDULED,LIVE,IN_PLAY,FINISHED' });
    },

    getMatch(id) {
        return this.fetch(`matches/${id}`);
    },

    getStandings(leagueCode) {
        return this.fetch(`competitions/${leagueCode}/standings`);
    },

    getScorers(leagueCode) {
        return this.fetch(`competitions/${leagueCode}/scorers`, { limit: 10 });
    },

    getTeams(leagueCode) {
        return this.fetch(`competitions/${leagueCode}/teams`);
    },

    getTeam(id) {
        return this.fetch(`teams/${id}`);
    },

    getTeamMatches(id, status = 'FINISHED', limit = 5) {
        return this.fetch(`teams/${id}/matches`, { status, limit });
    }
};

const arenaApi = {
    baseUrl: 'http://localhost:3001/api',
    apiKey: 'footballkey244341',

    async fetch(endpoint) {
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                headers: {
                    'x-api-key': this.apiKey,
                    'accept': '*/*'
                }
            });
            if (response.ok) return await response.json();
        } catch (e) {
            console.warn('ArenaVision Local API not reachable');
        }
        return null;
    },

    getLiveScores() {
        return this.fetch('/livescores');
    },

    getFixtureLinks(id) {
        return this.fetch(`/fixture/${id}`);
    }
};

const themeManager = {
    init() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateIcon(savedTheme);
    },
    toggle() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateIcon(newTheme);
    },
    updateIcon(theme) {
        const icon = document.querySelector('.theme-toggle i');
        if (icon) {
            icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    }
};

const favoritesManager = {
    toggle(id, type) {
        const favorites = this.get();
        const key = `${type}_${id}`;
        if (favorites.includes(key)) {
            const index = favorites.indexOf(key);
            favorites.splice(index, 1);
        } else {
            favorites.push(key);
        }
        localStorage.setItem('favorites', JSON.stringify(favorites));
        return favorites.includes(key);
    },
    get() {
        try {
            const data = JSON.parse(localStorage.getItem('favorites') || '[]');
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    },
    isFavorite(id, type) {
        return this.get().includes(`${type}_${id}`);
    }
};

const ui = {
    showLoading(container) {
        container.innerHTML = `
            <div class="skeleton" style="height: 100px; margin-bottom: 1rem;"></div>
            <div class="skeleton" style="height: 100px; margin-bottom: 1rem;"></div>
            <div class="skeleton" style="height: 100px; margin-bottom: 1rem;"></div>
        `;
    },
    showError(container, message) {
        container.innerHTML = `
            <div class="error-msg" style="text-align: center; padding: 2rem; color: var(--accent-color);">
                <i class="fas fa-exclamation-triangle" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>${message}</p>
                <button onclick="location.reload()" class="filter-btn active" style="margin-top: 1rem;">Retry</button>
            </div>
        `;
    },
    initMobileMenu() {
        const btn = document.querySelector('.mobile-menu-btn');
        if (!btn) return;
        const overlay = document.createElement('div');
        overlay.className = 'mobile-overlay';
        overlay.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <div class="logo" style="color: var(--primary-color)">
                    <i class="fas fa-futbol"></i> Elite<span>Football</span>
                </div>
                <button class="close-menu" style="background: none; border: none; font-size: 1.5rem; color: var(--text-main);"><i class="fas fa-times"></i></button>
            </div>
            <ul class="mobile-nav" style="display: flex; flex-direction: column; gap: 1.5rem; font-size: 1.2rem; font-weight: 600;">
                <li><a href="${window.location.pathname.includes('pages') ? '../index.html' : 'index.html'}"><i class="fas fa-home"></i> Matches</a></li>
                <li><a href="${window.location.pathname.includes('pages') ? 'standings.html' : 'pages/standings.html'}"><i class="fas fa-table"></i> Standings</a></li>
                <li><a href="${window.location.pathname.includes('pages') ? 'teams.html' : 'pages/teams.html'}"><i class="fas fa-users"></i> Teams</a></li>
            </ul>
        `;
        document.body.appendChild(overlay);
        const backdrop = document.createElement('div');
        backdrop.className = 'overlay-backdrop';
        document.body.appendChild(backdrop);
        btn.addEventListener('click', () => {
            overlay.classList.add('active');
            backdrop.classList.add('active');
        });
        const close = () => {
            overlay.classList.remove('active');
            backdrop.classList.remove('active');
        };
        overlay.querySelector('.close-menu').addEventListener('click', close);
        backdrop.addEventListener('click', close);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ui.initMobileMenu();
});
