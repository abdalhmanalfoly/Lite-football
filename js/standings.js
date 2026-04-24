document.addEventListener('DOMContentLoaded', () => {
    themeManager.init();
    
    let currentLeague = 'PL';
    const standingsContainer = document.getElementById('standingsContainer');
    const scorersContainer = document.getElementById('scorersContainer');
    const leagueNameElem = document.getElementById('leagueName');
    const leagueListItems = document.querySelectorAll('#leagueList li');
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    let currentData = null;

    const loadStandings = async (leagueCode) => {
        ui.showLoading(standingsContainer);
        ui.showLoading(scorersContainer);
        try {
            const data = await api.getStandings(leagueCode);
            leagueNameElem.innerText = `${data.competition.name}`;
            renderStandings(data.standings[0].table);
            
            // Also load scorers in background
            api.getScorers(leagueCode).then(scorersData => {
                renderScorers(scorersData.scorers);
            }).catch(e => {
                scorersContainer.innerHTML = '<p style="text-align: center; padding: 2rem;">Top scorers not available for this league.</p>';
            });

        } catch (error) {
            ui.showError(standingsContainer, 'Failed to load standings.');
        }
    };

    const renderStandings = (table) => {
        standingsContainer.innerHTML = `
            <table class="standings-table">
                <thead>
                    <tr>
                        <th># Team</th>
                        <th>PL</th>
                        <th>W</th>
                        <th>D</th>
                        <th>L</th>
                        <th>GD</th>
                        <th>PTS</th>
                        <th>Last 5</th>
                    </tr>
                </thead>
                <tbody>
                    ${table.map(row => {
                        const posClass = row.position <= 4 ? 'cl-pos' : row.position === 5 ? 'el-pos' : row.position >= 18 ? 'rel-pos' : '';
                        const form = (row.form || '').split(',').map(f => {
                            const cls = f === 'W' ? 'w' : f === 'D' ? 'd' : f === 'L' ? 'l' : '';
                            return `<span class="dot ${cls}">${f || '-'}</span>`;
                        }).join('');

                        return `
                            <tr>
                                <td>
                                    <div class="team-cell">
                                        <span class="pos ${posClass}">${row.position}</span>
                                        <img src="${row.team.crest}" alt="${row.team.name}" width="24" height="24" onerror="this.src='../images/default-crest.png'">
                                        <a href="team.html?id=${row.team.id}">${row.team.shortName || row.team.name}</a>
                                    </div>
                                </td>
                                <td>${row.playedGames}</td>
                                <td>${row.won}</td>
                                <td>${row.draw}</td>
                                <td>${row.lost}</td>
                                <td>${row.goalDifference}</td>
                                <td class="points">${row.points}</td>
                                <td><div class="form-dots">${form}</div></td>
                            </tr>
                        `;
                    }).join('')}
                </tbody>
            </table>
        `;
    };

    const renderScorers = (scorers) => {
        if (!scorers || scorers.length === 0) {
            scorersContainer.innerHTML = '<p style="text-align: center; padding: 2rem;">No scorer data available.</p>';
            return;
        }

        scorersContainer.innerHTML = `
            <table class="standings-table">
                <thead>
                    <tr>
                        <th># Player</th>
                        <th>Team</th>
                        <th>Goals</th>
                        <th>Assists</th>
                        <th>Penalties</th>
                    </tr>
                </thead>
                <tbody>
                    ${scorers.map((s, index) => `
                        <tr>
                            <td>
                                <div class="team-cell">
                                    <span class="pos">${index + 1}</span>
                                    <strong>${s.player.name}</strong>
                                </div>
                            </td>
                            <td>
                                <div class="team-cell">
                                    <img src="${s.team.crest}" alt="${s.team.name}" width="20" height="20" onerror="this.src='../images/default-crest.png'">
                                    <span>${s.team.shortName || s.team.name}</span>
                                </div>
                            </td>
                            <td class="points">${s.goals || 0}</td>
                            <td>${s.assists || 0}</td>
                            <td>${s.penalties || 0}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    };

    leagueListItems.forEach(item => {
        item.addEventListener('click', () => {
            leagueListItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentLeague = item.dataset.league;
            loadStandings(currentLeague);
        });
    });

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => {
                b.classList.remove('active');
                b.style.background = 'var(--secondary-color)';
                b.style.color = 'var(--text-main)';
            });
            btn.classList.add('active');
            btn.style.background = 'var(--primary-color)';
            btn.style.color = 'white';

            if (btn.dataset.tab === 'table') {
                standingsContainer.style.display = 'block';
                scorersContainer.style.display = 'none';
            } else {
                standingsContainer.style.display = 'none';
                scorersContainer.style.display = 'block';
            }
        });
    });

    loadStandings(currentLeague);
});
