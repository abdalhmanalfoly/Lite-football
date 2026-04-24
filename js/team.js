document.addEventListener('DOMContentLoaded', () => {
    themeManager.init();
    
    const urlParams = new URLSearchParams(window.location.search);
    const teamId = urlParams.get('id');
    
    if (!teamId) {
        window.location.href = 'teams.html';
        return;
    }

    const teamHeroContainer = document.getElementById('teamHeroContainer');
    const squadContainer = document.getElementById('squadContainer');
    const recentResults = document.getElementById('recentResults');
    const compList = document.getElementById('compList');

    const loadTeamDetails = async () => {
        ui.showLoading(teamHeroContainer);
        try {
            const [team, matchesData] = await Promise.all([
                api.getTeam(teamId),
                api.getTeamMatches(teamId)
            ]);
            
            renderHero(team);
            renderSquad(team.squad);
            renderRecentMatches(matchesData.matches, team.name);
            renderCompetitions(team.runningCompetitions);
        } catch (error) {
            ui.showError(teamHeroContainer, 'Failed to load team details.');
            console.error(error);
        }
    };

    const renderHero = (team) => {
        teamHeroContainer.innerHTML = `
            <div class="team-hero">
                <div class="hero-content">
                    <img src="${team.crest}" alt="${team.name}" class="team-crest-large" onerror="this.src='https://cdn-icons-png.flaticon.com/512/33/33736.png'">
                    <div class="hero-text">
                        <h1>${team.name}</h1>
                        <div class="team-subtitle">
                            <span><i class="fas fa-map-marker-alt"></i> ${team.area.name}</span>
                            <span><i class="fas fa-landmark"></i> ${team.venue || 'N/A'}</span>
                            <span><i class="fas fa-calendar-alt"></i> Founded ${team.founded || 'N/A'}</span>
                        </div>
                        <div class="info-grid" style="margin-top: 2rem;">
                            <div class="info-item">
                                <label>Coach</label>
                                <span>${team.coach.name || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <label>Website</label>
                                <span><a href="${team.website}" target="_blank" style="color: white; text-decoration: underline;">${team.website ? 'Official Site' : 'N/A'}</a></span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    };

    const renderSquad = (squad) => {
        if (!squad || squad.length === 0) {
            squadContainer.innerHTML = '<p>Squad information not available.</p>';
            return;
        }

        const positions = {
            'Goalkeeper': [],
            'Defence': [],
            'Midfield': [],
            'Offence': []
        };

        squad.forEach(player => {
            const pos = player.position || 'Staff';
            if (pos.includes('Goalkeeper')) positions['Goalkeeper'].push(player);
            else if (pos.includes('Defence') || pos.includes('Back')) positions['Defence'].push(player);
            else if (pos.includes('Midfield')) positions['Midfield'].push(player);
            else if (pos.includes('Offence') || pos.includes('Forward') || pos.includes('Wing')) positions['Offence'].push(player);
            else {
                if (!positions['Other']) positions['Other'] = [];
                positions['Other'].push(player);
            }
        });

        squadContainer.innerHTML = Object.entries(positions).map(([title, players]) => {
            if (players.length === 0) return '';
            return `
                <div class="squad-category">
                    <h4 class="category-title">${title}</h4>
                    <div class="squad-list">
                        ${players.map(p => `
                            <div class="player-row">
                                <div class="player-number">${p.shirtNumber || '#'}</div>
                                <div class="player-info">
                                    <h4>${p.name}</h4>
                                    <p>${p.nationality}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }).join('');
    };

    const renderRecentMatches = (matches, teamName) => {
        if (!matches || matches.length === 0) {
            recentResults.innerHTML = '<p>No recent matches found.</p>';
            return;
        }

        recentResults.innerHTML = matches.map(m => {
            const isHome = m.homeTeam.name === teamName;
            const opponent = isHome ? m.awayTeam.name : m.homeTeam.name;
            const teamScore = isHome ? m.score.fullTime.home : m.score.fullTime.away;
            const oppScore = isHome ? m.score.fullTime.away : m.score.fullTime.home;
            
            let result = 'D';
            if (teamScore > oppScore) result = 'W';
            else if (teamScore < oppScore) result = 'L';

            return `
                <div class="form-item">
                    <div class="form-result ${result}">${result}</div>
                    <div class="form-match-info">
                        vs <strong>${opponent}</strong>
                    </div>
                    <div class="form-score">${m.score.fullTime.home} - ${m.score.fullTime.away}</div>
                </div>
            `;
        }).join('');
    };

    const renderCompetitions = (comps) => {
        if (!comps || comps.length === 0) {
            compList.innerHTML = '<p>No active competitions.</p>';
            return;
        }

        compList.innerHTML = comps.map(c => `
            <div class="comp-tag">
                <img src="${c.emblem}" alt="${c.name}" onerror="this.style.display='none'">
                <span>${c.name}</span>
            </div>
        `).join('');
    };

    loadTeamDetails();
});
