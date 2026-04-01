/**
 * 凭证配置管理
 */

// @ts-ignore
import Conf from 'conf';
import { WecomConfig } from '../api/types';

export class CredentialsManager {
  private config: any;

  constructor() {
    const ConfClass = (Conf as any).default || Conf;
    this.config = new ConfClass({
      projectName: 'wecom-smartsheet-cli-nodejs',
      schema: {
        corpId: { type: 'string' },
        corpSecret: { type: 'string' },
        webhookKey: { type: 'string' },
        defaultDocid: { type: 'string' },
      },
    });
  }

  getConfig(): WecomConfig | null {
    const corpId = this.config.get('corpId');
    const corpSecret = this.config.get('corpSecret');

    if (!corpId || !corpSecret) {
      return null;
    }

    return {
      corpId,
      corpSecret,
      webhookKey: this.config.get('webhookKey'),
      defaultDocid: this.config.get('defaultDocid'),
    };
  }

  saveConfig(config: WecomConfig): void {
    this.config.set('corpId', config.corpId);
    this.config.set('corpSecret', config.corpSecret);
    if (config.webhookKey) {
      this.config.set('webhookKey', config.webhookKey);
    }
    if (config.defaultDocid) {
      this.config.set('defaultDocid', config.defaultDocid);
    }
  }

  clear(): void {
    this.config.clear();
  }

  getConfigPath(): string {
    return this.config.path;
  }
}
