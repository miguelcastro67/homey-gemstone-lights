import {
  CurrentlyPlaying,
  GemstonePattern,
  HubSettings,
} from '../models/GemstoneModels';

export interface IGemstoneClient {
  getHubSettings(): Promise<HubSettings>;
  getCurrentlyPlaying(): Promise<CurrentlyPlaying>;
  setPower(on: boolean): Promise<void>;
  playPattern(pattern: GemstonePattern): Promise<void>;
  playSolidColor(color: number): Promise<void>;
  setBrightness(brightness: number): Promise<void>;
}
