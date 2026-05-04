import React from 'react';
import Sidebar from './Sidebar';
import './Dashboard.css';
import './History.css';

class History extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      projects: [],
      loading: true,
      filter: 'all'
    };
    this.handleFilter = this.handleFilter.bind(this);
  }

  componentDidMount() {
    this.fetchProjects();
  }

  fetchProjects() {
    var token = localStorage.getItem('token');
    fetch(`${process.env.REACT_APP_API_URL}/api/projects`, {
      headers: { 'authorization': token }
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        this.setState({ projects: data, loading: false });
      }.bind(this))
      .catch(function() {
        this.setState({ loading: false });
      }.bind(this));
  }

  handleFilter(filter) {
    this.setState({ filter: filter });
  }

  getFiltered() {
    var projects = this.state.projects;
    var filter = this.state.filter;
    if (filter === 'all') return projects;
    return projects.filter(function(p) { return p.status === filter; });
  }

  getBadgeClass(status) {
    if (status === 'success') return 'badge badge-success';
    if (status === 'failed') return 'badge badge-fail';
    if (status === 'running') return 'badge badge-running';
    return 'badge badge-pending';
  }

  render() {
    var filtered = this.getFiltered();
    var projects = this.state.projects;
    var successCount = projects.filter(function(p) { return p.status === 'success'; }).length;
    var failCount = projects.filter(function(p) { return p.status === 'failed'; }).length;

    return (
      <div className="layout">
        <Sidebar active="history" />
        <div className="main-area">
          <div className="topbar">
            <div className="topbar-title">Project Run History</div>
          </div>

          <div className="content">
            <div className="history-summary">
              <div className="hist-stat">
                <div className="hist-stat-val">{projects.length}</div>
                <div className="hist-stat-label">Total Runs</div>
              </div>
              <div className="hist-stat">
                <div className="hist-stat-val green">{successCount}</div>
                <div className="hist-stat-label">Successful</div>
              </div>
              <div className="hist-stat">
                <div className="hist-stat-val red">{failCount}</div>
                <div className="hist-stat-label">Failed</div>
              </div>
              <div className="hist-stat">
                <div className="hist-stat-val blue">
                  {projects.length > 0 ? Math.round((successCount / projects.length) * 100) : 0}%
                </div>
                <div className="hist-stat-label">Success Rate</div>
              </div>
            </div>

            <div className="filter-bar">
              <button
                className={'filter-btn' + (this.state.filter === 'all' ? ' active' : '')}
                onClick={function() { this.handleFilter('all'); }.bind(this)}
              >
                All ({projects.length})
              </button>
              <button
                className={'filter-btn' + (this.state.filter === 'success' ? ' active' : '')}
                onClick={function() { this.handleFilter('success'); }.bind(this)}
              >
                Success ({successCount})
              </button>
              <button
                className={'filter-btn' + (this.state.filter === 'failed' ? ' active' : '')}
                onClick={function() { this.handleFilter('failed'); }.bind(this)}
              >
                Failed ({failCount})
              </button>
            </div>

            {this.state.loading ? (
              <div className="loading-text">Loading history...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">No runs found for this filter.</div>
            ) : (
              <div className="pipelines-card">
                <div className="pipeline-header-row">
                  <div className="ph-name">Project</div>
                  <div className="ph-status">Status</div>
                  <div className="ph-branch">Branch</div>
                  <div style={{ flex: 2 }}>Run At</div>
                  <div style={{ flex: 0.8, textAlign: 'center' }}>Duration</div>
                </div>
                {filtered.map(function(proj) {
                  return (
                    <div className="pipeline-row" key={proj._id}>
                      <div className="pipeline-name ph-name">{proj.projectName}</div>
                      <div className="ph-status">
                        <span className={this.getBadgeClass(proj.status)}>{proj.status}</span>
                      </div>
                      <div className="pipeline-branch ph-branch">{proj.branch}</div>
                      <div className="pipeline-time" style={{ flex: 2 }}>
                        {new Date(proj.runAt).toLocaleString()}
                      </div>
                      <div style={{ flex: 0.8, textAlign: 'center', fontSize: '12px', color: '#6b7280' }}>
                        {proj.duration > 0 ? proj.duration + 's' : '--'}
                      </div>
                    </div>
                  );
                }.bind(this))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default History;
