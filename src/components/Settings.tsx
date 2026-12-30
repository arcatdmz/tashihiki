import styles from './Settings.module.css'
import ConfigPanel from './ConfigPanel'

import type { ConfigurationControls } from '../quiz'
import Icon from './Icon'

interface SettingsProps extends ConfigurationControls {
  onBack: () => void
}

function Settings({ onBack, ...controls }: SettingsProps) {
  return (
    <div className={styles.settings}>
      <h2>
        <Icon name="settings" /> せってい
      </h2>
      <ConfigPanel {...controls} />

      <div className={styles['info-box']}>
        <p>
          <Icon name="bulb" /> せつめい
        </p>
        <ul>
          <li>むずかしさをえらぶと、もんだいのかずがかわるよ</li>
          <li>タイマーをひょうじすると、じかんをきろくできるよ</li>
          <li>じぶんできめるをえらぶと、すきなかずのはんいにできるよ</li>
        </ul>
      </div>

      <button className={styles['back-button']} onClick={onBack}>
        <Icon name="back" /> もどる
      </button>
    </div>
  )
}

export default Settings
