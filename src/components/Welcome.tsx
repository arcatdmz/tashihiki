import ConfigPanel from './ConfigPanel'
import './Welcome.css'

import type { ConfigurationControls } from '../quiz'
import Icon from './Icon'

interface WelcomeProps extends ConfigurationControls {
  onStart: () => void
}

function Welcome({ onStart, ...controls }: WelcomeProps) {
  return (
    <div className="welcome">
      <div className="welcome-content">
        <div className="welcome-intro">
          <h2>
            <Icon name="welcome" /> ようこそ！
          </h2>
          <p>
            たしひきアプリへようこそ！
            たしざんとひきざんのれんしゅうができるよ。
          </p>
          <button className="start-button" onClick={onStart}>
            <Icon name="play" /> はじめる
          </button>
        </div>
        <div className="welcome-settings">
          <h3>
            <Icon name="settings" /> せってい
          </h3>
          <ConfigPanel {...controls} />
        </div>
      </div>
    </div>
  )
}

export default Welcome
