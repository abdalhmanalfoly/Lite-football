document.addEventListener('DOMContentLoaded', () => {
    themeManager.init();
    
    let currentLeague = 'PL';
    let allTeams = [];
    const teamsGrid = document.getElementById('teamsGrid');
    const leagueTeamsHeading = document.getElementById('leagueTeamsHeading');
    const leagueListItems = document.querySelectorAll('#leagueList li');
    const teamSearch = document.getElementById('teamSearch');

    const loadTeams = async (leagueCode) => {
        ui.showLoading(teamsGrid);
        try {
            const data = await api.getTeams(leagueCode);
            allTeams = data.teams;
            leagueTeamsHeading.innerText = `${data.competition.name} Teams`;
            renderTeams(allTeams);
        } catch (error) {
            ui.showError(teamsGrid, 'Failed to load teams.');
        }
    };

    const renderTeams = (teams) => {
        if (teams.length === 0) {
            teamsGrid.innerHTML = '<p style="text-align: center; grid-column: 1/-1;">No teams found.</p>';
            return;
        }

        teamsGrid.innerHTML = teams.map(team => `
            <div class="team-card" onclick="window.location.href='team.html?id=${team.id}'">
                <img src="${team.crest}" alt="${team.name}" onerror="this.src='../images/default-crest.png'">
                <h3>${team.shortName || team.name}</h3>
                <p><i class="fas fa-map-marker-alt"></i> ${team.venue || 'N/A'}</p>
                <p><i class="fas fa-calendar-alt"></i> Founded: ${team.founded || 'N/A'}</p>
            </div>
        `).join('');
    };

    teamSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = allTeams.filter(team => 
            team.name.toLowerCase().includes(query) || 
            (team.shortName && team.shortName.toLowerCase().includes(query))
        );
        renderTeams(filtered);
    });

    leagueListItems.forEach(item => {
        item.addEventListener('click', () => {
            leagueListItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentLeague = item.dataset.league;
            loadTeams(currentLeague);
        });
    });

    loadTeams(currentLeague);
});
