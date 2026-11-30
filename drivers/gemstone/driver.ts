'use strict';

import Homey from 'homey';

import { GemstoneDiscoveryProvider } from '../../src/discovery/GemstoneDiscoveryProvider';
import type { CurrentlyPlaying } from '../../src/models/GemstoneModels';

interface SolidColorActionArgs {
  device: Homey.Device & { playSolidColor(color: number): Promise<void> };
  color: string;
}

interface PlaybackConditionArgs {
  device: Homey.Device & { getObservedPlayback(): CurrentlyPlaying };
}

module.exports = class GemstoneDriver extends Homey.Driver {

  /**
   * onInit is called when the driver is initialized.
   */
  async onInit(): Promise<void> {
    this.homey.flow.getActionCard('gemstone_pick_solid_color')
      .registerRunListener(async ({ device, color }: SolidColorActionArgs) => {
        if (!/^#[0-9a-f]{6}$/i.test(color)) {
          throw new Error('Choose an RGB color from the picker');
        }

        const red = Number.parseInt(color.slice(1, 3), 16);
        const green = Number.parseInt(color.slice(3, 5), 16);
        const blue = Number.parseInt(color.slice(5, 7), 16);
        // Hub2 packs the color as W, B, G, R. RGB input leaves W at zero.
        await device.playSolidColor((blue << 16) | (green << 8) | red);
        return true;
      });

    this.homey.flow.getActionCard('gemstone_play_solid_color')
      .registerRunListener(async ({ device, color }: SolidColorActionArgs) => {
        const code = color.trim();
        if (!/^[0-9a-f]{8}$/i.test(code)) {
          throw new Error('Enter a Gemstone solid color code with eight hex digits');
        }

        await device.playSolidColor(Number.parseInt(code, 16));
        return true;
      });

    this.homey.flow.getConditionCard('gemstone_pattern_brightness_at_least')
      .registerRunListener(async ({ device, percentage }: PlaybackConditionArgs & { percentage: number }) => {
        const state = device.getObservedPlayback();
        const brightness = state.pattern?.brightness;
        const observedPercentage = brightness === undefined
          ? undefined
          : Math.round(brightness * 100 / 255);
        const passed = state.onState
          && observedPercentage !== undefined
          && observedPercentage >= percentage;
        this.log('Gemstone Pattern brightness check', {
          device: device.getName(),
          on: state.onState,
          brightness,
          observedPercentage,
          dimLevel: device.getCapabilityValue('dim'),
          requestedPercentage: percentage,
          passed,
        });
        return passed;
      });

    this.homey.flow.getConditionCard('gemstone_pattern_playing')
      .registerRunListener(async ({ device }: PlaybackConditionArgs) => {
        const state = device.getObservedPlayback();
        return state.onState && Boolean(state.pattern);
      });

    this.homey.flow.getConditionCard('gemstone_solid_color_playing')
      .registerRunListener(async ({ device }: PlaybackConditionArgs) => {
        const state = device.getObservedPlayback();
        return state.onState && !state.pattern && typeof state.color === 'number';
      });

    this.log('Gemstone Hub2 driver initialized');
  }

  /**
   * onPair is called when a pairing session is started.
   */
  async onPair(session: Homey.Driver.PairSession): Promise<void> {

    session.setHandler('validate_host', async (data) => {
      const host = String(data.host ?? '').trim();

      if (!host) {
        throw new Error('Please enter the IP address of your Gemstone Hub2.');
      }

      this.log(`Validating Gemstone Hub2 at ${host}`);

      const discovery = new GemstoneDiscoveryProvider();
      const discovered = await discovery.validateHost(host);

      this.log(
        `Found Gemstone Hub2 "${discovered.name}" at ${discovered.host}`,
      );

      return {
        name: discovered.name,
        data: {
          id: discovered.id,
        },
        settings: {
          host: discovered.host,
        },
      };
    });
  }

};
