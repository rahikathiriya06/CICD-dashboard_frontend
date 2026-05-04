import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Sidebar.css';

class Sidebar extends React.Component {
  constructor(props) {
    super(props);
    this.handleLogout = this.handleLogout.bind(this);
  }

  handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.props.navigate('/login');
  }

  render() {
    var user = JSON.parse(localStorage.getItem('user') || '{}');
    var active = this.props.active;

    return (
      <div className="sidebar">
        <div className="sidebar-logo">
          <span className="sidebar-icon">&#9654;</span>
          <div>
            <div className="sidebar-title">DevFlow CI</div>
            <div className="sidebar-sub">CI/CD Dashboard</div>
          </div>
        </div>

        <div className="nav-section">Main</div>

        <Link to="/dashboard" className={'nav-item' + (active === 'dashboard' ? ' active' : '')}>
          <span className="nav-icon">&#9632;</span>
          Dashboard
        </Link>

        <Link to="/pipelines" className={'nav-item' + (active === 'pipelines' ? ' active' : '')}>
          <span className="nav-icon">&#9656;</span>
          Pipelines
        </Link>

        <Link to="/history" className={'nav-item' + (active === 'history' ? ' active' : '')}>
          <span className="nav-icon">&#9679;</span>
          History
        </Link>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{user.name ? user.name[0].toUpperCase() : 'U'}</div>
            <div>
              <div className="user-name">{user.name || 'User'}</div>
              <div className="user-email">{user.email || ''}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={this.handleLogout}>
            Logout
          </button>
        </div>
      </div>
    );
  }
}

function SidebarWrapper(props) {
  var navigate = useNavigate();
  return <Sidebar {...props} navigate={navigate} />;
}

export default SidebarWrapper;
