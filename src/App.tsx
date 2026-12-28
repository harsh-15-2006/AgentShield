
import { useState } from 'react'
import './App.css'
import { detectSensitiveInfo } from './engine/detection/detectSensitiveInfo'
import { maskSensitiveInfo, type MaskResult } from './engine/masking/maskSensitiveInfo'
import { restoreSensitiveInfo } from './engine/restoration/restoreSensitiveInfo'

function App() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<MaskResult | null>(null)
  const [restored, setRestored] = useState(false)

  const handleScan = () => {
    const detections = detectSensitiveInfo(input)
    const masked = maskSensitiveInfo(input, detections)

    setResult(masked)
    setRestored(false)
  }

  const handleRestore = () => {
    if (!result) return

    const original = restoreSensitiveInfo(
      result.maskedText,
      result.mappings
    )

    setInput(original)
    setRestored(true)
  }

  const handleClear = () => {
    setInput('')
    setResult(null)
    setRestored(false)
  }

  return (
    <main className="dashboard">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h1>AgentShield</h1>
            <p>PERSONAL AI PRIVACY</p>
          </div>
        </div>
        <span className="version">v0.1.0</span>
      </header>

      <section className="welcome">
        <p className="eyebrow">YOUR PRIVACY COMPANION</p>
        <h2>Your AI conversations.<br />Your information. Your control.</h2>
        <p className="subtitle">
          Inspect and mask sensitive information before sharing prompts with AI.
        </p>
      </section>

      <section className="status-card">
        <div className="status-icon">!</div>
        <div>
          <h3>Local privacy playground</h3>
          <p>Text detection and masking run locally in this extension. Automatic platform protection is not enabled.</p>
        </div>
      </section>

      <section className="section playground">
        <div className="section-heading">
          <h3>Test your prompt</h3>
          <span>LOCAL PROCESSING</span>
        </div>

        <textarea
          className="prompt-input"
          value={input}
          onChange={(event) => {
            setInput(event.target.value)
            setResult(null)
            setRestored(false)
          }}
          placeholder="Example: My email is test@example.com. Call me at +91 98765 43210."
          rows={5}
        />

        <div className="action-row">
          <button
            className="primary-button"
            onClick={handleScan}
            disabled={!input.trim()}
          >
            Scan and protect
          </button>
          <button className="secondary-button" onClick={handleClear}>
            Clear
          </button>
        </div>
      </section>

      {result && (
        <section className="section results">
          <div className="section-heading">
            <h3>Scan results</h3>
            <span>{result.mappings.length} DETECTED</span>
          </div>

          <div className="result-summary">
            {result.mappings.length > 0
              ? `${result.mappings.length} sensitive candidate(s) detected.`
              : 'No supported sensitive patterns detected.'}
          </div>

          {result.mappings.length > 0 && (
            <div className="detection-list">
              {result.mappings.map((mapping, index) => (
                <div className="detection-item" key={`${mapping.placeholder}-${index}`}>
                  <span className="category">{mapping.category}</span>
                  <span className="masked-value">{mapping.placeholder}</span>
                </div>
              ))}
            </div>
          )}

          <h3 className="output-title">Protected prompt</h3>
          <div className="protected-output">
            {result.maskedText}
          </div>

          <button
            className="secondary-button restore-button"
            onClick={handleRestore}
            disabled={restored || result.mappings.length === 0}
          >
            {restored ? 'Original restored' : 'Restore original locally'}
          </button>

          {restored && (
            <p className="success-message">
              Original text restored from the in-memory mapping.
            </p>
          )}
        </section>
      )}

      <section className="section activity">
        <div className="section-heading">
          <h3>Privacy principles</h3>
          <span>AGENTSHIELD</span>
        </div>
        <div className="empty-state">
          <div className="empty-icon">◈</div>
          <h3>Local-first processing</h3>
          <p>The playground does not send your entered text to an AgentShield server.</p>
        </div>
      </section>

      <footer>
        <span>AgentShield Personal</span>
        <span>Privacy starts with control.</span>
      </footer>
    </main>
  )
}

export default App
