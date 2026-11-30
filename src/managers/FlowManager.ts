'use strict';

import Homey from 'homey';
import { GemstoneCatalogManager } from './GemstoneCatalogManager';
import { GemstonePatternConverter } from '../utils/GemstonePatternConverter';
import { CurrentlyPlaying, GemstonePattern } from '../models/GemstoneModels';

interface CatalogSelection {
  id: string;
  name: string;
}

interface PatternPlaybackDevice extends Homey.Device {
  playPattern(pattern: GemstonePattern): Promise<void>;
  getObservedPlayback(): CurrentlyPlaying;
}

interface PlayPatternArgs {
  device: PatternPlaybackDevice;
  folder?: CatalogSelection;
  pattern?: CatalogSelection & { folderId: string };
}

export class FlowManager {

  private readonly homey: Homey.App;

  private readonly catalogManager: GemstoneCatalogManager;

  public constructor(
    homey: Homey.App,
    catalogManager: GemstoneCatalogManager,
  ) {
    this.homey = homey;
    this.catalogManager = catalogManager;
  }

  public initialize(): void {
    this.homey.homey.flow.getActionCard('refresh_gemstone_catalog')
      .registerRunListener(async () => {
        await this.catalogManager.refresh();
        return true;
      });

    this.homey.log('Initializing Gemstone FlowManager');

    const card = this.homey.homey.flow.getActionCard('play_pattern');
    const condition = this.homey.homey.flow.getConditionCard('gemstone_selected_pattern_playing');

    for (const patternCard of [card, condition]) {
      patternCard.registerArgumentAutocompleteListener(
        'folder',
        async (query: string) => {
          const search = query.toLowerCase();

          return this.catalogManager.getFolders()
            .map(item => ({
              id: item.folder.folderId,
              name: item.folder.name,
              description:
                `${item.patterns.length} Patterns · ${item.folder.folderId}`,
            }))
            .filter(item => item.name.toLowerCase().includes(search))
            .sort((a, b) => a.name.localeCompare(b.name));
        },
      );

      patternCard.registerArgumentAutocompleteListener(
        'pattern',
        async (query: string, args: PlayPatternArgs) => {
          if (!args.folder?.id) {
            return [];
          }

          const folderId = args.folder.id;
          const search = query.toLowerCase();

          return this.catalogManager.getPatterns(folderId)
            .map(pattern => ({
              id: pattern.id,
              folderId,
              name:
                pattern.userModifiedPatternData?.name
                ?? pattern.patternData.name,
            }))
            .filter(item => item.name.toLowerCase().includes(search))
            .sort((a, b) => a.name.localeCompare(b.name));
        },
      );
    }

    const getSelectedPattern = (args: PlayPatternArgs) => {
      if (!this.catalogManager.isLoaded()) {
        throw new Error('Gemstone catalog is not loaded');
      }

      if (!args.folder?.id || !args.pattern?.id) {
        throw new Error('Choose a Folder and Pattern');
      }

      if (args.pattern.folderId !== args.folder.id) {
        throw new Error('Folder changed; please select the Pattern again');
      }

      const pattern = this.catalogManager.getPattern(
        args.folder.id,
        args.pattern.id,
      );

      if (!pattern) {
        throw new Error('The selected Pattern is no longer in the catalog');
      }

      return pattern;
    };

    condition.registerRunListener(async (args: PlayPatternArgs) => {
      const selected = getSelectedPattern(args);
      const selectedId = selected.userModifiedPatternData?.id ?? selected.patternData.id;
      const state = args.device.getObservedPlayback();
      return state.onState && Boolean(selectedId && state.pattern?.id === selectedId);
    });

    card.registerRunListener(async (args: PlayPatternArgs) => {
      await args.device.playPattern(GemstonePatternConverter.toLocal(getSelectedPattern(args)));

      return true;
    });

    this.homey.log('Gemstone FlowManager initialized');
  }

}
