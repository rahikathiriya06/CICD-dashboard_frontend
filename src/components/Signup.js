import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

class Signup extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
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
    var name = this.state.name;
    var email = this.state.email;
    var password = this.state.password;
    var confirmPassword = this.state.confirmPassword;

    if (!name || !email || !password || !confirmPassword) {
      this.setState({ error: 'All fields are required' });
      return;
    }

    if (password.length < 6) {
      this.setState({ error: 'Password must be at least 6 characters' });
      return;
    }

    if (password !== confirmPassword) {
      this.setState({ error: 'Passwords do not match' });
      return;
    }

    this.setState({ loading: true, error: '' });

    try {
      var response = await fetch(`${process.env.REACT_APP_API_URL}/api/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, email: email, password: password })
      });

      var data = await response.json();

      if (!response.ok) {
        this.setState({ error: data.message || 'Signup failed', loading: false });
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
            <h2>Create Account</h2>
            <p>Join DevFlow CI today</p>
          </div>

          <form onSubmit={this.handleSubmit}>
            {this.state.error && (
              <div className="auth-error">{this.state.error}</div>
            )}

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Your full name"
                value={this.state.name}
                onChange={this.handleChange}
              />
            </div>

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
              <label>Password (min 6 characters)</label>
              <input
                type="password"
                name="password"
                placeholder="Create a password"
                value={this.state.password}
                onChange={this.handleChange}
              />
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Repeat your password"
                value={this.state.confirmPassword}
                onChange={this.handleChange}
              />
            </div>

            <button className="auth-btn" type="submit" disabled={this.state.loading}>
              {this.state.loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign In</Link>
          </div>
        </div>
      </div>
    );
  }
}

function SignupWrapper(props) {
  var navigate = useNavigate();
  return <Signup {...props} navigate={navigate} />;
}

export default SignupWrapper;
