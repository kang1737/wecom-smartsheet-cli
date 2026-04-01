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
        botId: { type: 'string' },
        botSecret: { type: 'string' },
        webhookKey: { type: 'string' },
        defaultDocid: { type: 'string' },
      },
    });
  }

  getConfig(): WecomConfig | null {
    const botId = this.config.get('botId');
    const botSecret = this.config.get('botSecret');

    if (!botId || !botSecret) {
      return null;
    }

    return {
      botId,
      botSecret,
      webhookKey: this.config.get('webhookKey'),
      defaultDocid: this.config.get('defaultDocid'),
    };
  }

  saveConfig(config: WecomConfig): void {
    this.config.set('botId', config.botId);
    this.config.set('botSecret', config.botSecret);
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
