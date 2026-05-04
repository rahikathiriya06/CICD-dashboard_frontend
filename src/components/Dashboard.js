import React from 'react';
import Sidebar from './Sidebar';
import './Dashboard.css';

class Dashboard extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      stats: { total: 0, success: 0, failed: 0, running: 0 },
      recentProjects: [],
      loading: true,
      runMessage: ''
    };
    this.handleRunAll = this.handleRunAll.bind(this);
  }

  componentDidMount() {
    this.fetchStats();
    this.fetchProjects();
  }

  fetchStats() {
    var token = localStorage.getItem('token');
    fetch(`${process.env.REACT_APP_API_URL}/api/stats`, {
      headers: { 'authorization': token }
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        this.setState({ stats: data });
      }.bind(this))
      .catch(function() {});
  }

  fetchProjects() {
    var token = localStorage.getItem('token');
    fetch(`${process.env.REACT_APP_API_URL}/api/projects`, {
      headers: { 'authorization': token }
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        this.setState({ recentProjects: data.slice(0, 5), loading: false });
      }.bind(this))
      .catch(function() {
        this.setState({ loading: false });
      }.bind(this));
  }

  handleRunAll() {
    this.setState({ runMessage: 'Starting all pipelines...' });
    setTimeout(function() {
      this.setState({ runMessage: '' });
      this.fetchStats();
      this.fetchProjects();
    }.bind(this), 3000);
  }

  getBadgeClass(status) {
    if (status === 'success') return 'badge badge-success';
    if (status === 'failed') return 'badge badge-fail';
    if (status === 'running') return 'badge badge-running';
    return 'badge badge-pending';
  }

  render() {
    var stats = this.state.stats;
    var rate = stats.total > 0 ? Math.round((stats.success / stats.total) * 100) : 0;

    return (
      <div className="layout">
        <Sidebar active="dashboard" />
        <div className="main-area">
          <div className="topbar">
            <div className="topbar-title">Dashboard Overview</div>
            <div className="topbar-actions">
              {this.state.runMessage && (
                <span className="run-msg">{this.state.runMessage}</span>
              )}
              <button className="btn-primary" onClick={this.handleRunAll}>
                &#9654; Run All
              </button>
            </div>
          </div>

          <div className="content">
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-label">Total Builds</div>
                <div className="stat-val">{stats.total}</div>
                <div className="stat-sub">{stats.running} running now</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Success Rate</div>
                <div className="stat-val">{rate}%</div>
                <div className={'stat-sub ' + (rate >= 70 ? 'green' : 'red')}>
                  {stats.success} passed
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Failed Builds</div>
                <div className="stat-val">{stats.failed}</div>
                <div className="stat-sub red">{stats.failed > 0 ? 'needs attention' : 'all good'}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Running</div>
                <div className="stat-val">{stats.running}</div>
                <div className="stat-sub blue">in progress</div>
              </div>
            </div>

            <div className="section-title">Recent Pipelines</div>

            {this.state.loading ? (
              <div className="loading-text">Loading pipelines...</div>
            ) : this.state.recentProjects.length === 0 ? (
              <div className="empty-state">
                No pipelines yet. Go to Pipelines to run your first build!
              </div>
            ) : (
              <div className="pipelines-card">
                {this.state.recentProjects.map(function(proj) {
                  return (
                    <div className="pipeline-row" key={proj._id}>
                      <div className="pipeline-name">{proj.projectName}</div>
                      <span className={this.getBadgeClass(proj.status)}>
                        {proj.status}
                      </span>
                      <div className="pipeline-branch">{proj.branch}</div>
                      <div className="pipeline-time">
                        {new Date(proj.runAt).toLocaleString()}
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

export default Dashboard;
