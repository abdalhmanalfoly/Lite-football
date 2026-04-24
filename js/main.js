document.addEventListener('DOMContentLoaded', () => {
    themeManager.init();
    
    let currentLeague = 'PL';
    let currentFilter = 'all';
    let matches = [];

    const matchGrid = document.getElementById('matchGrid');
    const leagueListItems = document.querySelectorAll('#leagueList li');
    const filterBtns = document.querySelectorAll('.filter-btn');

    const loadMatches = async (leagueCode) => {
        ui.showLoading(matchGrid);
        try {
            const data = await api.getMatches(leagueCode);
            
            // Filter matches for a wider window (7 days ago to 7 days ahead)
            const now = new Date();
            const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
            const sevenDaysAhead = new Date(now.getTime() + (7 * 24 * 60 * 60 * 1000));

            matches = data.matches.filter(m => {
                const matchDate = new Date(m.utcDate);
                return matchDate >= sevenDaysAgo && matchDate <= sevenDaysAhead;
            });

            // Sort matches: Live first, then by date
            matches.sort((a, b) => {
                if (a.status === 'IN_PLAY' && b.status !== 'IN_PLAY') return -1;
                if (a.status !== 'IN_PLAY' && b.status === 'IN_PLAY') return 1;
                return new Date(a.utcDate) - new Date(b.utcDate);
            });

            renderMatches(matches);
            document.getElementById('matchHeading').textContent = `${data.competition.name} Matches`;
        } catch (error) {
            ui.showError(matchGrid, error.message || 'Failed to load matches.');
        }
    };

    const renderMatches = (matchesToRender) => {
        if (matchesToRender.length === 0) {
            matchGrid.innerHTML = `
                <div style="text-align: center; padding: 3rem; background: var(--card-bg); border-radius: 12px; box-shadow: var(--shadow);">
                    <i class="fas fa-calendar-times" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem; display: block;"></i>
                    <p>No matches found in the current 14-day window.</p>
                </div>
            `;
            return;
        }

        matchGrid.innerHTML = matchesToRender.map(match => {
            const statusClass = match.status === 'IN_PLAY' || match.status === 'LIVE' ? 'live' : '';
            const statusText = match.status === 'IN_PLAY' || match.status === 'LIVE' ? 'LIVE' : 
                             match.status === 'FINISHED' ? 'FT' : 
                             new Date(match.utcDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const isLive = match.status === 'IN_PLAY' || match.status === 'LIVE';

            return `
                <div class="match-card" onclick="window.location.href='pages/match.html?id=${match.id}'">
                    <div class="match-time">
                        <span class="match-status ${statusClass}">${statusText}</span>
                        ${isLive ? '<span class="live-minute">LIVE</span>' : ''}
                        <span style="font-size: 0.7rem; margin-top: 0.3rem;">${new Date(match.utcDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div class="match-teams">
                        <div class="team-row">
                            <div class="team-info">
                                <img src="${match.homeTeam.crest}" alt="${match.homeTeam.name}" class="team-logo" onerror="this.src='https://cdn-icons-png.flaticon.com/512/33/33736.png'">
                                <span>${match.homeTeam.shortName || match.homeTeam.name}</span>
                            </div>
                            <span class="score">${match.score.fullTime.home !== null ? match.score.fullTime.home : '-'}</span>
                        </div>
                        <div class="team-row">
                            <div class="team-info">
                                <img src="${match.awayTeam.crest}" alt="${match.awayTeam.name}" class="team-logo" onerror="this.src='https://cdn-icons-png.flaticon.com/512/33/33736.png'">
                                <span>${match.awayTeam.shortName || match.awayTeam.name}</span>
                            </div>
                            <span class="score">${match.score.fullTime.away !== null ? match.score.fullTime.away : '-'}</span>
                        </div>
                    </div>
                    <div class="match-actions">
                        ${isLive ? `
                            <button class="watch-btn" onclick="event.stopPropagation(); window.location.href='pages/match.html?id=${match.id}&stream=true'">
                                <i class="fas fa-play"></i> Watch
                            </button>
                        ` : ''}
                        <button class="fav-btn ${favoritesManager.isFavorite(match.id, 'match') ? 'active' : ''}" 
                                onclick="event.stopPropagation(); toggleFav(${match.id}, 'match', this)">
                            <i class="fas fa-star"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    };

    // Filter logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            
            if (currentFilter === 'all') {
                renderMatches(matches);
            } else if (currentFilter === 'FAVORITES') {
                const filtered = matches.filter(m => favoritesManager.isFavorite(m.id, 'match'));
                renderMatches(filtered);
            } else {
                const filtered = matches.filter(m => m.status === currentFilter || (currentFilter === 'LIVE' && m.status === 'IN_PLAY'));
                renderMatches(filtered);
            }
        });
    });

    // League selection
    leagueListItems.forEach(item => {
        item.addEventListener('click', () => {
            leagueListItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentLeague = item.dataset.league;
            loadMatches(currentLeague);
        });
    });

    window.toggleFav = (id, type, btn) => {
        const isFav = favoritesManager.toggle(id, type);
        btn.classList.toggle('active', isFav);
        if (currentFilter === 'FAVORITES') {
            const filtered = matches.filter(m => favoritesManager.isFavorite(m.id, 'match'));
            renderMatches(filtered);
        }
    };

    // Initial load
    loadMatches(currentLeague);

    // Auto refresh every 30 seconds for live data
    setInterval(() => {
        if (currentFilter === 'LIVE' || currentFilter === 'all') {
            loadMatches(currentLeague);
        }
    }, 30000);
});
