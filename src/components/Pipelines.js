import React from 'react';
import Sidebar from './Sidebar';
import './Dashboard.css';
import './Pipeline.css';

var LANGUAGE_OPTIONS = ['javascript', 'python', 'java', 'c', 'go', 'ruby', 'php'];

var SAMPLE_CODE = {
  javascript: '// JavaScript sample\nfunction greet(name) {\n  return "Hello, " + name + "!";\n}\n\nvar result = greet("DevFlow CI");\nconsole.log(result);\n\nfor (var i = 1; i <= 5; i++) {\n  console.log("Pipeline step " + i + " completed");\n}\n\nconsole.log("Build finished successfully!");',
  python: '# Python sample\ndef greet(name):\n    return f"Hello, {name}!"\n\nresult = greet("DevFlow CI")\nprint(result)\n\nfor i in range(1, 6):\n    print(f"Pipeline step {i} completed")\n\nprint("Build finished successfully!")',
  java: '// Java sample\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from DevFlow CI!");\n        for (int i = 1; i <= 5; i++) {\n            System.out.println("Pipeline step " + i + " completed");\n        }\n        System.out.println("Build finished successfully!");\n    }\n}',
  c: '// C sample\n#include <stdio.h>\n\nint main() {\n    printf("Hello from DevFlow CI!\\n");\n    for (int i = 1; i <= 5; i++) {\n        printf("Pipeline step %d completed\\n", i);\n    }\n    printf("Build finished successfully!\\n");\n    return 0;\n}',
  go: '// Go sample\npackage main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello from DevFlow CI!")\n    for i := 1; i <= 5; i++ {\n        fmt.Printf("Pipeline step %d completed\\n", i)\n    }\n    fmt.Println("Build finished successfully!")\n}',
  ruby: '# Ruby sample\ndef greet(name)\n  "Hello, #{name}!"\nend\n\nputs greet("DevFlow CI")\n\n(1..5).each do |i|\n  puts "Pipeline step #{i} completed"\nend\n\nputs "Build finished successfully!"',
  php: '<?php\n// PHP sample\nfunction greet($name) {\n    return "Hello, $name!";\n}\n\necho greet("DevFlow CI") . "\\n";\n\nfor ($i = 1; $i <= 5; $i++) {\n    echo "Pipeline step $i completed\\n";\n}\n\necho "Build finished successfully!\\n";\n?>'
};

class Pipelines extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      projectName: '',
      branch: 'main',
      language: 'javascript',
      code: SAMPLE_CODE['javascript'],
      projects: [],
      activeLog: null,
      message: '',
      messageType: '',
      loading: false,
      polling: null,
      liveProjectId: null
    };
    this.handleRun = this.handleRun.bind(this);
    this.handleChange = this.handleChange.bind(this);
    this.handleLanguageChange = this.handleLanguageChange.bind(this);
    this.handleCodeChange = this.handleCodeChange.bind(this);
    this.viewLog = this.viewLog.bind(this);
    this.closeLog = this.closeLog.bind(this);
    this.loadSample = this.loadSample.bind(this);
    this.clearCode = this.clearCode.bind(this);
  }

  componentDidMount() {
    this.fetchProjects();
  }

  componentWillUnmount() {
    if (this.state.polling) {
      clearInterval(this.state.polling);
    }
  }

  fetchProjects() {
    var token = localStorage.getItem('token');
    fetch(`${process.env.REACT_APP_API_URL}/api/projects`, {
      headers: { 'authorization': token }
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        this.setState({ projects: data });
      }.bind(this))
      .catch(function() {});
  }

  handleChange(e) {
    this.setState({ [e.target.name]: e.target.value });
  }

  handleLanguageChange(e) {
    var lang = e.target.value;
    this.setState({ language: lang });
  }

  handleCodeChange(e) {
    this.setState({ code: e.target.value });
  }

  loadSample() {
    var lang = this.state.language;
    this.setState({ code: SAMPLE_CODE[lang] || '' });
  }

  clearCode() {
    this.setState({ code: '' });
  }

  handleRun(e) {
    e.preventDefault();
    var projectName = this.state.projectName.trim();
    var branch = this.state.branch.trim() || 'main';
    var code = this.state.code.trim();
    var language = this.state.language;

    if (!projectName) {
      this.setState({ message: 'Please enter a project name', messageType: 'error' });
      return;
    }
    if (!code) {
      this.setState({ message: 'Please paste or write your code before running', messageType: 'error' });
      return;
    }

    this.setState({ loading: true, message: '', messageType: '' });

    var token = localStorage.getItem('token');
    fetch(`${process.env.REACT_APP_API_URL}/api/projects/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'authorization': token
      },
      body: JSON.stringify({
        projectName: projectName,
        branch: branch,
        code: code,
        language: language
      })
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        this.setState({
          loading: false,
          message: 'Pipeline running! Your code is being executed...',
          messageType: 'success',
          liveProjectId: data.project._id
        });
        this.fetchProjects();

        var polling = setInterval(function() {
          this.fetchProjects();
          // Auto-open log when run finishes
          var proj = this.state.projects.find(function(p) { return p._id === data.project._id; });
          if (proj && proj.status !== 'running') {
            clearInterval(polling);
            this.setState({ polling: null, activeLog: proj });
          }
        }.bind(this), 2000);

        this.setState({ polling: polling });

        setTimeout(function() {
          clearInterval(polling);
          this.setState({ polling: null });
          this.fetchProjects();
        }.bind(this), 20000);
      }.bind(this))
      .catch(function() {
        this.setState({ loading: false, message: 'Failed to start pipeline. Is backend running on port 5000?', messageType: 'error' });
      }.bind(this));
  }

  viewLog(proj) {
    this.setState({ activeLog: proj });
  }

  closeLog() {
    this.setState({ activeLog: null });
  }

  getBadgeClass(status) {
    if (status === 'success') return 'badge badge-success';
    if (status === 'failed') return 'badge badge-fail';
    if (status === 'running') return 'badge badge-running';
    return 'badge badge-pending';
  }

  renderLogLines(logs) {
    if (!logs) return null;
    return logs.split('\n').map(function(line, idx) {
      var cls = 'log-line';
      if (line.includes('[OK]') || line.includes('successfully') || line.includes('PROGRAM OUTPUT')) cls += ' log-ok';
      else if (line.includes('[ERROR]') || line.includes('[FAILED]') || line.includes('ERROR')) cls += ' log-err';
      else if (line.includes('[INFO]')) cls += ' log-info';
      else if (line.startsWith('━')) cls += ' log-sep';
      return (
        <div className={cls} key={idx}>{line}</div>
      );
    });
  }

  render() {
    var activeLog = this.state.activeLog;
    // Try to get fresh version of activeLog from projects list
    if (activeLog) {
      var fresh = this.state.projects.find(function(p) { return p._id === activeLog._id; });
      if (fresh) activeLog = fresh;
    }

    return (
      <div className="layout">
        <Sidebar active="pipelines" />
        <div className="main-area">
          <div className="topbar">
            <div className="topbar-title">Pipelines — Code Runner</div>
          </div>

          <div className="content">

            {/* Code Input Panel */}
            <div className="run-panel">
              <div className="run-panel-title">&#9654; Paste Code &amp; Run Pipeline</div>
              <p className="run-panel-desc">
                Paste 50–100 lines of real code in any language. The pipeline will automatically detect the language, execute it, and show you the real output or errors.
              </p>

              <form onSubmit={this.handleRun}>
                {this.state.message && (
                  <div className={'run-msg-box ' + this.state.messageType}>
                    {this.state.message}
                  </div>
                )}

                {/* Top row: project name, branch, language */}
                <div className="run-form-row">
                  <div className="form-group">
                    <label>Project Name</label>
                    <input
                      type="text"
                      name="projectName"
                      placeholder="e.g. my-python-script"
                      value={this.state.projectName}
                      onChange={this.handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Branch</label>
                    <input
                      type="text"
                      name="branch"
                      placeholder="main"
                      value={this.state.branch}
                      onChange={this.handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Language</label>
                    <select
                      name="language"
                      value={this.state.language}
                      onChange={this.handleLanguageChange}
                      className="lang-select"
                    >
                      {LANGUAGE_OPTIONS.map(function(lang) {
                        return <option key={lang} value={lang}>{lang.toUpperCase()}</option>;
                      })}
                    </select>
                  </div>
                </div>

                {/* Code editor area */}
                <div className="code-editor-wrapper">
                  <div className="code-editor-topbar">
                    <span className="code-lang-badge">{this.state.language}</span>
                    <div className="code-editor-actions">
                      <button type="button" className="code-action-btn" onClick={this.loadSample}>
                        Load Sample
                      </button>
                      <button type="button" className="code-action-btn" onClick={this.clearCode}>
                        Clear
                      </button>
                    </div>
                  </div>
                  <textarea
                    className="code-editor"
                    value={this.state.code}
                    onChange={this.handleCodeChange}
                    placeholder={'// Paste your ' + this.state.language + ' code here...\n// The pipeline will run it automatically when you click Run'}
                    spellCheck="false"
                  />
                  <div className="code-editor-footer">
                    <span className="line-count">
                      {this.state.code ? this.state.code.split('\n').length + ' lines' : '0 lines'}
                    </span>
                    <span>Ctrl+A to select all</span>
                  </div>
                </div>

                <div className="run-submit-row">
                  <button className="run-btn-big" type="submit" disabled={this.state.loading}>
                    {this.state.loading ? (
                      <span>&#9679; Running...</span>
                    ) : (
                      <span>&#9654; Run &amp; Build Code</span>
                    )}
                  </button>
                  {this.state.loading && (
                    <span className="running-hint">Executing your code... logs will appear automatically</span>
                  )}
                </div>
              </form>
            </div>

            {/* Pipeline runs table */}
            <div className="section-title">All Pipeline Runs</div>

            {this.state.projects.length === 0 ? (
              <div className="empty-state">No pipelines run yet. Paste code above and click Run!</div>
            ) : (
              <div className="pipelines-card">
                <div className="pipeline-header-row">
                  <div className="ph-name">Project</div>
                  <div className="ph-lang">Lang</div>
                  <div className="ph-status">Status</div>
                  <div className="ph-branch">Branch</div>
                  <div className="ph-time">Run At</div>
                  <div className="ph-dur">Time</div>
                  <div className="ph-action">Output</div>
                </div>
                {this.state.projects.map(function(proj) {
                  return (
                    <div
                      className={'pipeline-row' + (proj._id === this.state.liveProjectId ? ' row-highlight' : '')}
                      key={proj._id}
                    >
                      <div className="pipeline-name ph-name">{proj.projectName}</div>
                      <div className="ph-lang">
                        <span className="lang-tag">{proj.language || 'js'}</span>
                      </div>
                      <div className="ph-status">
                        <span className={this.getBadgeClass(proj.status)}>
                          {proj.status === 'running' ? '⟳ running' : proj.status}
                        </span>
                      </div>
                      <div className="pipeline-branch ph-branch">{proj.branch}</div>
                      <div className="pipeline-time ph-time">{new Date(proj.runAt).toLocaleString()}</div>
                      <div className="ph-dur">{proj.duration > 0 ? proj.duration + 's' : '--'}</div>
                      <div className="ph-action">
                        <button className="log-btn" onClick={function() { this.viewLog(proj); }.bind(this)}>
                          View Logs
                        </button>
                      </div>
                    </div>
                  );
                }.bind(this))}
              </div>
            )}
          </div>

          {/* Log Modal */}
          {activeLog && (
            <div className="log-overlay">
              <div className="log-modal">
                <div className="log-modal-header">
                  <div>
                    <div className="log-modal-title">
                      {activeLog.projectName}
                      <span className={'modal-badge ' + this.getBadgeClass(activeLog.status)}>
                        {activeLog.status}
                      </span>
                    </div>
                    <div className="log-modal-sub">
                      {activeLog.language && activeLog.language.toUpperCase()} &bull; {activeLog.branch} &bull; {new Date(activeLog.runAt).toLocaleString()}
                    </div>
                  </div>
                  <button className="close-btn" onClick={this.closeLog}>&#10005;</button>
                </div>

                {activeLog.status === 'running' ? (
                  <div className="log-running-msg">
                    <div className="spinner"></div>
                    Pipeline is still running... logs will appear when done.
                  </div>
                ) : (
                  <div className="log-output">
                    {this.renderLogLines(activeLog.logs)}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default Pipelines;
