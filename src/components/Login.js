import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

class Login extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      email: '',
      password: '',
      error: '',
      loading: false
    };
    this.handleSubmit = this.handleSubmit.bind(this);
    this.handleChange = this.handleChange.bind(this);
  }

  handleChange(e) {
    this.setState({ [e.target.name]: e.target.value, error: '' });
  }

  async handleSubmit(e) {
    e.preventDefault();
    var email = this.state.email;
    var password = this.state.password;

    if (!email || !password) {
      this.setState({ error: 'Please fill in all fields' });
      return;
    }

    this.setState({ loading: true, error: '' });

    try {
      var response = await fetch(`${process.env.REACT_APP_API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      });

      var data = await response.json();

      if (!response.ok) {
        this.setState({ error: data.message || 'Login failed', loading: false });
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      this.props.navigate('/dashboard');
    } catch (err) {
      this.setState({ error: 'Server error. Make sure backend is running.', loading: false });
    }
  }

  render() {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-logo">&#9654;</div>
            <h2>DevFlow CI</h2>
            <p>Sign in to your dashboard</p>
          </div>

          <form onSubmit={this.handleSubmit}>
            {this.state.error && (
              <div className="auth-error">{this.state.error}</div>
            )}

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={this.state.email}
                onChange={this.handleChange}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={this.state.password}
                onChange={this.handleChange}
              />
            </div>

            <button className="auth-btn" type="submit" disabled={this.state.loading}>
              {this.state.loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="auth-footer">
            Don't have an account? <Link to="/signup">Sign Up</Link>
          </div>
        </div>
      </div>
    );
  }
}

function LoginWrapper(props) {
  var navigate = useNavigate();
  return <Login {...props} navigate={navigate} />;
}

export default LoginWrapper;
