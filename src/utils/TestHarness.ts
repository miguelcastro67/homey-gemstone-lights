'use strict';

import { GemstoneCatalogManager } from '../managers/GemstoneCatalogManager';
import { GemstoneClient } from '../clients/GemstoneClient';
import { GemstonePatternConverter } from './GemstonePatternConverter';

export class TestHarness {
  public static async run(
    catalogManager: GemstoneCatalogManager,
  ): Promise<void> {

    console.log('---- Gemstone Catalog Test ----');

    try {
      const catalog = catalogManager.getCatalog();

      if (!catalog) {
        throw new Error('Gemstone catalog is not loaded');
      }
      
      if (!catalog) {
        throw new Error(
          'Gemstone catalog is not loaded',
        );
      }

      const totalZones = catalog.devices.reduce(
        (total, device) => total + device.zones.length,
        0,
      );

      const totalDesigns = catalog.devices.reduce(
        (total, device) => total + device.designs.length,
        0,
      );

      const totalPatterns = catalog.folders.reduce(
        (total, folder) => total + folder.patterns.length,
        0,
      );

      console.log('Gemstone catalog summary:', {
        homegroups: catalog.homegroups.length,
        devices: catalog.devices.length,
        deviceGroups: catalog.deviceGroups.length,
        zones: totalZones,
        designs: totalDesigns,
        folders: catalog.folders.length,
        patterns: totalPatterns,
      });

      console.log(
        'Gemstone devices:',
        catalog.devices.map(item => ({
          id: item.device.id,
          name: item.device.name,
          localIp: item.device.hub.localIp,
          zones: item.zones.length,
          designs: item.designs.length,
        })),
      );

      console.log(
        'Gemstone Device Groups:',
        catalog.deviceGroups.map(item => ({
          id: item.id,
          name: item.name,
          deviceIds: item.deviceIds,
        })),
      );

      console.log(
        'Gemstone Pattern folders:',
        catalog.folders.map(item => ({
          id: item.folder.folderId,
          name: item.folder.name,
          patterns: item.patterns.length,
        })),
      );

      const downloadedFolder = catalog.folders.find(
        item => item.folder.folderId
          === 'b55cb0ac-49d4-418c-8f56-742f41677b7d',
      );

      const halloweenClassic = downloadedFolder?.patterns.find(
        pattern => pattern.patternData.name === 'Halloween Classic',
      );

      if (!halloweenClassic) {
        throw new Error(
          'Halloween Classic was not found in Downloaded Patterns',
        );
      }

      console.log(
        'HALLOWEEN CLASSIC CLOUD RECORD:',
        JSON.stringify(halloweenClassic, null, 2),
      );

      const front = catalogManager.getDevice('h2-1094-t5k4');

      if (!front) {
        throw new Error('House Front was not found in the catalog');
      }

      const frontClient = new GemstoneClient(front.device.hub.localIp);

      console.log(
        'HOUSE FRONT LOCAL PLAYBACK:',
        JSON.stringify(
          await frontClient.getCurrentlyPlaying(),
          null,
          2,
        ),
      );

      const source = {
        ...halloweenClassic.patternData,
        ...halloweenClassic.userModifiedPatternData,
      };

      const extraParameters: Record<string, { value: number } | number> = {};

      for (const [key, parameter] of Object.entries(
        source.extraParameters ?? {},
      )) {
        if (key === 'version' && typeof parameter === 'number') {
          extraParameters[key] = parameter;
        } else if (
          typeof parameter === 'object'
          && parameter !== null
          && 'value' in parameter
          && typeof parameter.value === 'number'
        ) {
          extraParameters[key] = { value: parameter.value };
        } else {
          throw new Error(`Unexpected Pattern extra parameter: ${key}`);
        }
      }

      if (
        source.backgroundColor === undefined
        || source.brightness === undefined
        || source.speed === undefined
        || source.direction === undefined
      ) {
        throw new Error('Halloween Classic is missing required playback fields');
      }

      const localPattern = GemstonePatternConverter.toLocal(
        halloweenClassic,
      );

      console.log(
        'SENDING HALLOWEEN CLASSIC TO HOUSE FRONT:',
        JSON.stringify(localPattern, null, 2),
      );

      //await frontClient.playPattern(localPattern);

      console.log(
        'HOUSE FRONT AFTER PLAY:',
        JSON.stringify(
          await frontClient.getCurrentlyPlaying(),
          null,
          2,
        ),
      );

      console.log('---- Gemstone Catalog Test Complete ----');

    } catch (error) {
      console.error(
        'Gemstone catalog test FAILED:',
        error,
      );

      throw error;
    }
  }
}