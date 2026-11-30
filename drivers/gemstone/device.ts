'use strict';

import Homey from 'homey';
import { GemstoneClient } from '../../src/clients/GemstoneClient';
import { CurrentlyPlaying, GemstonePattern } from '../../src/models/GemstoneModels';

const CURRENT_PATTERN_CAPABILITY = 'gemstone_current_pattern';
const NO_ACTIVE_SOLID_COLOR = 'No active solid color';
type PlaybackToken = Awaited<ReturnType<Homey.Device['homey']['flow']['createToken']>>;

module.exports = class GemstoneDevice extends Homey.Device {

  private client!: GemstoneClient;
  private pollInterval?: NodeJS.Timeout;
  private observedPlayback?: CurrentlyPlaying;
  private currentPatternToken?: PlaybackToken;
  private publishedPatternName?: string;
  private currentSolidColorToken?: PlaybackToken;
  private publishedSolidColor = NO_ACTIVE_SOLID_COLOR;

  private consecutivePollFailures = 0;

  private static readonly MAX_POLL_FAILURES = 3;

  /**
   * onInit is called when the device is initialized.
   */
  async onInit(): Promise<void> {
    const host = this.getSetting('host');

    if (!host) {
      throw new Error('Gemstone Hub2 IP address is not configured.');
    }

    this.log(`Initializing Gemstone Hub2 at ${host}`);

    this.client = new GemstoneClient(host);

    if (!this.hasCapability(CURRENT_PATTERN_CAPABILITY)) {
      await this.addCapability(CURRENT_PATTERN_CAPABILITY);
    }

    const tokenSuffix = Buffer.from(String(this.getData().id), 'utf8').toString('hex');
    try {
      this.currentPatternToken = await this.homey.flow.createToken(
        `gemstone_current_pattern_${tokenSuffix}`,
        { type: 'string', title: `Current Pattern (${this.getName()})`, value: '' },
      );
    } catch (error) {
      this.error('Failed to register Gemstone Current Pattern tag', error);
    }

    try {
      this.currentSolidColorToken = await this.homey.flow.createToken(
        `gemstone_current_solid_color_${tokenSuffix}`,
        {
          type: 'string',
          title: `Current Solid Color (${this.getName()})`,
          value: NO_ACTIVE_SOLID_COLOR,
        },
      );
    } catch (error) {
      this.error('Failed to register Gemstone Current Solid Color tag', error);
    }

    this.registerCapabilityListener('onoff',
      async (value: boolean) => {
        this.log(`Setting power to ${value}`);

        await this.client.setPower(value);

        this.log(`Power set to ${value}`);
      },
    );

    this.registerCapabilityListener('dim',
      async (value: number) => {
        const brightness = Math.round(value * 255);

        this.log(
          `Setting brightness to ${brightness} (${Math.round(value * 100)}%)`,
        );

        await this.client.setBrightness(brightness);

        this.log(`Brightness set to ${brightness}`);
      },
    );

    try {
      await this.refreshState();

      this.consecutivePollFailures = 0;

      if (!this.getAvailable()) {
        await this.setAvailable();

        this.log(
          'Gemstone Hub2 connection restored during initialization',
        );
      }
    } catch (error) {
      this.error(
        'Initial Gemstone Hub2 state refresh failed:',
        error,
      );

      this.consecutivePollFailures = GemstoneDevice.MAX_POLL_FAILURES;

      if (this.getAvailable()) {
        await this.setUnavailable(
          'Gemstone Hub2 is not responding',
        );

        this.log(
          'Gemstone Hub2 marked unavailable during initialization',
        );
      }
    }

    this.log(`Gemstone Hub2 at ${host} initialized`);

    this.pollInterval = this.homey.setInterval(async () => {
      try {
        await this.refreshState();

        this.consecutivePollFailures = 0;

        if (!this.getAvailable()) {
          await this.setAvailable();

          this.log(
            'Gemstone Hub2 connection restored',
          );
        }
      }
      catch (error) {
        this.consecutivePollFailures = Math.min(
          this.consecutivePollFailures + 1,
          GemstoneDevice.MAX_POLL_FAILURES,
        );

        if (this.consecutivePollFailures >= GemstoneDevice.MAX_POLL_FAILURES) {
          if (this.getAvailable()) {
            this.error(
              `Failed to refresh Gemstone Hub2 state `
              + `(${this.consecutivePollFailures}/`
              + `${GemstoneDevice.MAX_POLL_FAILURES}):`,
              error,
            );

            await this.setUnavailable(
              'Gemstone Hub2 is not responding',
            );

            this.log(
              'Gemstone Hub2 marked unavailable',
            );
          }
           else {
            this.log('Gemstone Hub2 is not responding; retrying');
          }
        } else {
          this.error(
            `Failed to refresh Gemstone Hub2 state `
            + `(${this.consecutivePollFailures}/`
            + `${GemstoneDevice.MAX_POLL_FAILURES}):`,
            error,
          );
        }
      }
    }, 60_000);
  }

  public async playPattern(pattern: GemstonePattern): Promise<void> {
    this.log(`Playing Pattern: ${pattern.name}`);

    await this.client.playPattern(pattern);
    await this.refreshState();

    this.log(`Pattern playback requested: ${pattern.name}`);
  }

  public getObservedPlayback(): CurrentlyPlaying {
    if (!this.observedPlayback) {
      throw new Error('Gemstone Hub2 playback state is unknown');
    }

    return this.observedPlayback;
  }

  public async playSolidColor(color: number): Promise<void> {
    await this.client.playSolidColor(color);
    await this.refreshState();
  }

  private async updateCurrentPattern(name: string): Promise<void> {
    if (this.currentPatternToken && this.publishedPatternName !== name) {
      try {
        await this.currentPatternToken.setValue(name);
        this.publishedPatternName = name;
      } catch (error) {
        this.error('Failed to publish Gemstone Current Pattern tag', error);
      }
    }

    if (this.getCapabilityValue(CURRENT_PATTERN_CAPABILITY) !== name) {
      await this.setCapabilityValue(CURRENT_PATTERN_CAPABILITY, name)
        .catch(error => this.error('Failed to update Gemstone Current Pattern', error));
    }
  }

  private async updateCurrentSolidColor(value: string): Promise<void> {
    if (this.currentSolidColorToken && this.publishedSolidColor !== value) {
      try {
        await this.currentSolidColorToken.setValue(value);
        this.publishedSolidColor = value;
      } catch (error) {
        this.error('Failed to publish Gemstone Current Solid Color tag', error);
      }
    }
  }

  /**
   * Reads the current Hub2 state and updates Homey capabilities.
   */
  private async refreshState(): Promise<void> {
    let state: CurrentlyPlaying;
    try {
      state = await this.client.getCurrentlyPlaying();
    } catch (error) {
      this.observedPlayback = undefined;
      await this.updateCurrentPattern('');
      await this.updateCurrentSolidColor(NO_ACTIVE_SOLID_COLOR);
      throw error;
    }

    const previous = this.observedPlayback;
    this.observedPlayback = state;
    const previousPattern = previous?.onState ? previous.pattern : undefined;
    const activePattern = state.onState ? state.pattern : undefined;
    await this.updateCurrentPattern(activePattern?.name ?? '');
    const previousColor = previous?.onState && !previous.pattern ? previous.color : undefined;
    const activeColor = state.onState && !state.pattern ? state.color : undefined;
    const solidColor = activeColor === undefined
      ? NO_ACTIVE_SOLID_COLOR
      : (activeColor >>> 0).toString(16).toUpperCase().padStart(8, '0');
    await this.updateCurrentSolidColor(solidColor);

    if (previous && activeColor !== undefined && previousColor !== activeColor) {
      void this.homey.flow.getDeviceTriggerCard('gemstone_solid_color_changed')
        .trigger(this, { solid_color: solidColor })
        .catch(error => this.error('Failed to trigger Gemstone solid color Flow', error));
    }

    if (previous && activePattern && previousPattern?.id !== activePattern.id) {
      void this.homey.flow.getDeviceTriggerCard('gemstone_active_pattern_changed')
        .trigger(this, { pattern: activePattern.name })
        .catch(error => this.error('Failed to trigger Gemstone Pattern Flow', error));
    }

    //this.log('RAW CURRENTLY PLAYING:', JSON.stringify(state, null, 2));

    await this.setCapabilityValue(
      'onoff',
      state.onState,
    );

    if (state.pattern) {
      await this.setCapabilityValue(
        'dim',
        state.pattern.brightness / 255,
      );
    }
  }

  async onDeleted(): Promise<void> {
    if (this.pollInterval) {
      this.homey.clearInterval(this.pollInterval);
    }

    const token = this.currentPatternToken;
    this.currentPatternToken = undefined;
    await token?.unregister()
      .catch(error => this.error('Failed to unregister Gemstone Current Pattern tag', error));

    const solidColorToken = this.currentSolidColorToken;
    this.currentSolidColorToken = undefined;
    await solidColorToken?.unregister()
      .catch(error => this.error('Failed to unregister Gemstone Current Solid Color tag', error));

    this.log('Gemstone Hub2 device deleted');
  }

};
