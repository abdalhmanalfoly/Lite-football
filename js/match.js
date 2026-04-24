document.addEventListener('DOMContentLoaded', () => {
    themeManager.init();
    
    const urlParams = new URLSearchParams(window.location.search);
    const matchId = urlParams.get('id');
    
    if (!matchId) {
        window.location.href = '../index.html';
        return;
    }

    const matchHeader = document.getElementById('matchHeader');
    const tabContent = document.getElementById('tabContent');
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    let matchData = null;

    const loadMatchDetails = async () => {
        ui.showLoading(matchHeader);
        try {
            matchData = await api.getMatch(matchId);
            renderHeader(matchData);
            
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('stream') === 'true') {
                renderStreamSection();
            }

            renderTab('stats'); // Default tab
        } catch (error) {
            ui.showError(matchHeader, 'Failed to load match details.');
        }
    };

    const renderStreamSection = async () => {
        const streamContainer = document.createElement('div');
        streamContainer.className = 'content-card';
        streamContainer.style.background = 'var(--secondary-color)';
        streamContainer.style.marginBottom = '2rem';
        streamContainer.innerHTML = `
            <div class="card-header">
                <h3><i class="fas fa-tv"></i> Live Streams (ArenaVision)</h3>
            </div>
            <div id="streamList" style="display: flex; flex-direction: column; gap: 1rem;">
                <div class="skeleton" style="height: 50px;"></div>
            </div>
        `;
        matchHeader.after(streamContainer);

        const arenaData = await arenaApi.getFixtureLinks(matchId);
        const streamList = document.getElementById('streamList');

        if (arenaData && arenaData.links && arenaData.links.length > 0) {
            streamList.innerHTML = arenaData.links.map(link => `
                <div style="display: flex; justify-content: space-between; align-items: center; background: var(--card-bg); padding: 1rem; border-radius: 12px; border: 1px solid var(--border-color);">
                    <div>
                        <strong style="display: block;">${link.name || 'ArenaVision Channel'}</strong>
                        <span style="font-size: 0.8rem; color: var(--text-muted);">${link.language || 'Multi-language'} | ${link.quality || 'HD'}</span>
                    </div>
                    <a href="${link.url}" target="_blank" class="watch-btn" style="margin: 0;">
                        <i class="fas fa-external-link-alt"></i> Open Stream
                    </a>
                </div>
            `).join('');
        } else {
            streamList.innerHTML = `
                <div style="text-align: center; padding: 1rem; color: var(--text-muted);">
                    <p>No active streams found for this match on ArenaVision local server.</p>
                    <p style="font-size: 0.8rem; margin-top: 0.5rem;">Make sure your local ArenaVision proxy is running at http://localhost:3001</p>
                </div>
            `;
        }
    };

    const renderHeader = (data) => {
        const homeScore = data.score.fullTime.home ?? '-';
        const awayScore = data.score.fullTime.away ?? '-';
        const date = new Date(data.utcDate).toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        const time = new Date(data.utcDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const isLive = data.status === 'IN_PLAY' || data.status === 'LIVE';

        matchHeader.innerHTML = `
            <div class="match-header-card">
                <div class="match-main-info">
                    <div class="team-display">
                        <img src="${data.homeTeam.crest}" alt="${data.homeTeam.name}" onerror="this.src='https://cdn-icons-png.flaticon.com/512/33/33736.png'">
                        <h2>${data.homeTeam.name}</h2>
                    </div>
                    
                    <div class="score-center">
                        <div class="match-status-badge ${isLive ? 'live' : ''}">
                            ${isLive ? '<i class="fas fa-circle" style="font-size: 0.6rem; margin-right: 5px;"></i> LIVE' : data.status.replace('_', ' ')}
                        </div>
                        <div class="score-box">${homeScore} - ${awayScore}</div>
                        ${data.score?.halfTime?.home !== null && data.score?.halfTime?.home !== undefined ? `
                            <div style="font-size: 0.9rem; opacity: 0.8; font-weight: bold; background: rgba(255,255,255,0.1); padding: 0.2rem 0.8rem; border-radius: 10px; margin-top: -0.5rem;">
                                HT: ${data.score.halfTime.home} - ${data.score.halfTime.away}
                            </div>
                        ` : ''}
                    </div>

                    <div class="team-display">
                        <img src="${data.awayTeam.crest}" alt="${data.awayTeam.name}" onerror="this.src='https://cdn-icons-png.flaticon.com/512/33/33736.png'">
                        <h2>${data.awayTeam.name}</h2>
                    </div>
                </div>

                <div class="match-details-meta">
                    <div class="meta-tag"><i class="fas fa-calendar"></i> ${date}</div>
                    <div class="meta-tag"><i class="fas fa-clock"></i> ${time}</div>
                    ${data.venue ? `<div class="meta-tag"><i class="fas fa-landmark"></i> ${data.venue}</div>` : ''}
                    ${data.referees && data.referees.length > 0 ? `<div class="meta-tag"><i class="fas fa-user-shield"></i> ${data.referees[0].name}</div>` : ''}
                </div>
            </div>
        `;
    };

    const renderTab = (tabName) => {
        tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.tab === tabName));
        
        switch(tabName) {
            case 'stats':
                renderStats();
                break;
        }
    };



    const renderStats = () => {
        if (['TIMED', 'SCHEDULED', 'POSTPONED', 'CANCELLED'].includes(matchData.status)) {
            tabContent.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-hourglass-start" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <h3 style="margin-bottom: 0.5rem;">Match hasn't started yet</h3>
                    <p style="color: var(--text-muted);">Statistics will be available after kickoff.</p>
                </div>
            `;
            return;
        }

        // Placeholder stats with better UI
        tabContent.innerHTML = `
            <div style="max-width: 600px; margin: 0 auto;">
                <h3 style="text-align: center; margin-bottom: 2rem;">Match Statistics</h3>
                ${renderStatRow('Possession', '54%', '46%')}
                ${renderStatRow('Total Shots', '14', '9')}
                ${renderStatRow('Shots on Target', '6', '3')}
                ${renderStatRow('Corners', '8', '4')}
                ${renderStatRow('Fouls', '11', '13')}
                ${renderStatRow('Yellow Cards', '2', '3')}
            </div>
        `;
    };

    const renderStatRow = (label, homeVal, awayVal) => {
        const h = parseInt(homeVal);
        const a = parseInt(awayVal);
        const total = h + a;
        const hPerc = (h / total) * 100;
        const aPerc = (a / total) * 100;

        return `
            <div style="margin-bottom: 1.5rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-weight: 700;">
                    <span>${homeVal}</span>
                    <span style="color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase;">${label}</span>
                    <span>${awayVal}</span>
                </div>
                <div style="height: 8px; background: var(--secondary-color); border-radius: 4px; overflow: hidden; display: flex;">
                    <div style="width: ${hPerc}%; background: var(--primary-color);"></div>
                    <div style="width: ${aPerc}%; background: var(--accent-color);"></div>
                </div>
            </div>
        `;
    };

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => renderTab(btn.dataset.tab));
    });

    loadMatchDetails();
});
